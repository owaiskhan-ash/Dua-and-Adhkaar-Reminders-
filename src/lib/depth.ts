/**
 * Depth engine: everything that reacts to the pointer, a finger, or the phone being tilted.
 *
 * What keeps it smooth at any refresh rate:
 *  - it only ever changes `transform` (directly, or through --px / --py), which the graphics chip
 *    applies without the browser re-laying-out or repainting anything;
 *  - it writes at most once per display frame, and only to what is on screen;
 *  - its loop stops as soon as things come to rest, so a still screen costs nothing.
 */

const clamp = (value: number) => Math.min(1, Math.max(-1, value));

/* ---------------- scenes: layered artwork that shifts with the viewing angle ---------------- */

const visible = new Set<HTMLElement>();
const aim = { x: 0, y: 0 };
const view = { x: 0, y: 0 };
let scenesOn = false;
let sceneFrame = 0;
let sceneTime = 0;

function drawScenes(time: number) {
  // Easing by elapsed time looks the same at 60, 90 or 120 frames per second.
  const step = 1 - Math.exp(-Math.min(64, time - sceneTime) / 120);
  sceneTime = time;
  view.x += (aim.x - view.x) * step;
  view.y += (aim.y - view.y) * step;
  const resting = Math.abs(aim.x - view.x) < 0.003 && Math.abs(aim.y - view.y) < 0.003;
  if (resting) Object.assign(view, aim);
  for (const element of visible) {
    element.style.setProperty("--px", view.x.toFixed(4));
    element.style.setProperty("--py", view.y.toFixed(4));
  }
  sceneFrame = resting ? 0 : requestAnimationFrame(drawScenes);
}

function wakeScenes() {
  if (sceneFrame || !visible.size) return;
  sceneTime = performance.now();
  sceneFrame = requestAnimationFrame(drawScenes);
}

/* The angle the phone is held at counts as "straight on". It is re-learned continuously, so the
   picture settles again after a couple of seconds however the phone is being held. */
let rest: { beta: number; gamma: number; time: number } | null = null;
let sensing = false;

function onTilt(event: DeviceOrientationEvent) {
  const { beta, gamma } = event;
  if (typeof beta !== "number" || typeof gamma !== "number") return;
  const time = event.timeStamp;
  if (!rest || Math.abs(beta - rest.beta) > 60 || Math.abs(gamma - rest.gamma) > 60) {
    rest = { beta, gamma, time };
  }
  const drift = 1 - Math.exp(-(time - rest.time) / 1600);
  rest.beta += (beta - rest.beta) * drift;
  rest.gamma += (gamma - rest.gamma) * drift;
  rest.time = time;
  const x = clamp((gamma - rest.gamma) / 13);
  const y = clamp((beta - rest.beta) / 13);
  // Ignore the tremor of a hand, otherwise the loop would never get to sleep.
  if (Math.abs(x - aim.x) < 0.04 && Math.abs(y - aim.y) < 0.04) return;
  aim.x = x;
  aim.y = y;
  wakeScenes();
}

/** The motion sensor is only switched on while a scene is actually visible. */
function syncSensor() {
  // iPhones ask the user for permission first; a pop-up is not worth it for a visual effect.
  const needsPermission =
    typeof DeviceOrientationEvent !== "undefined" &&
    "requestPermission" in (DeviceOrientationEvent as unknown as object);
  const wanted = scenesOn && visible.size > 0 && !needsPermission;
  if (wanted === sensing) return;
  sensing = wanted;
  rest = null;
  if (wanted) window.addEventListener("deviceorientation", onTilt);
  else window.removeEventListener("deviceorientation", onTilt);
}

/** Ref for an element whose layers read --px / --py (both -1…1, 0 = straight on). */
export function sceneRef(element: HTMLElement | null) {
  if (!element) return;
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) visible.add(element);
    else visible.delete(element);
    syncSensor();
    if (scenesOn) wakeScenes();
  });
  observer.observe(element);
  return () => {
    observer.disconnect();
    visible.delete(element);
    syncSensor();
  };
}

/* ---------------- cards that lean towards the finger or pointer ---------------- */

const glare = document.createElement("span");
glare.className = "glare";
glare.setAttribute("aria-hidden", "true");
const glow = glare.appendChild(document.createElement("i"));

let held: HTMLElement | null = null;
let box: DOMRect | null = null;
let pressed = false;
let leanFrame = 0;
const point = { x: 0, y: 0 };

function lean() {
  leanFrame = 0;
  if (!held || !box) return;
  const x = clamp(((point.x - box.left) / box.width) * 2 - 1);
  const y = clamp(((point.y - box.top) / box.height) * 2 - 1);
  const most = Number(held.dataset.tilt) || 6;
  // Wide cards lean less sideways, otherwise their far edge would swing a long way.
  const sideways = most * Math.min(1, 210 / box.width);
  held.style.transform =
    `perspective(760px) rotateX(${(-y * most).toFixed(2)}deg) ` +
    `rotateY(${(x * sideways).toFixed(2)}deg) scale(${pressed ? 0.972 : 1})`;
  glow.style.transform = `translate3d(${(point.x - box.left).toFixed(1)}px, ${(point.y - box.top).toFixed(1)}px, 0)`;
}

function letGo() {
  if (!held) return;
  const card = held;
  held = null;
  pressed = false;
  card.style.transform = "";
  glare.classList.remove("on");
  window.setTimeout(() => {
    if (held === card) return;
    delete card.dataset.tilting;
    if (glare.parentElement === card) glare.remove();
  }, 340);
}

function take(card: HTMLElement) {
  if (held === card) return;
  letGo();
  held = card;
  box = card.getBoundingClientRect();
  card.dataset.tilting = "";
  card.append(glare);
  glare.classList.add("on");
}

/* ---------------- safety net for slow phones ---------------- */

/**
 * Times the frames of the first few scrolls. If this device cannot keep up (twice in a row a
 * typical frame took longer than 24 ms, i.e. under ~42 fps), the optional effects are dropped.
 */
function watchScrolling(root: HTMLElement, onSlow: () => void) {
  let times: number[] = [];
  let previous = 0;
  let lastScroll = 0;
  let frame = 0;
  let slow = 0;
  let good = 0;

  function sample(time: number) {
    if (previous) times.push(time - previous);
    previous = time;
    if (performance.now() - lastScroll < 140) {
      frame = requestAnimationFrame(sample);
      return;
    }
    frame = 0;
    // Judged by time, not by number of frames: a slow phone draws few frames per swipe.
    if (times.length >= 6 && times.reduce((sum, each) => sum + each, 0) >= 280) {
      const typical = times.sort((a, b) => a - b)[times.length >> 1];
      if (typical > 24) slow += 1;
      else {
        good += 1;
        slow = 0;
      }
    }
    times = [];
    previous = 0;
    if (slow >= 2) onSlow();
    if (slow >= 2 || good >= 3) stop();
  }
  function onScroll() {
    lastScroll = performance.now();
    if (!frame) frame = requestAnimationFrame(sample);
  }
  function stop() {
    root.removeEventListener("scroll", onScroll, true);
    cancelAnimationFrame(frame);
  }
  root.addEventListener("scroll", onScroll, { capture: true, passive: true });
  return stop;
}

/* ---------------- start / stop ---------------- */

/** Starts the engine for the app shell. `full` adds the scenes and the slow-phone check. */
export function startDepth(root: HTMLElement, full: boolean, onSlow: () => void) {
  const cardAt = (event: PointerEvent) =>
    event.target instanceof Element ? event.target.closest<HTMLElement>("[data-tilt]") : null;

  function track(event: PointerEvent) {
    point.x = event.clientX;
    point.y = event.clientY;
    if (!leanFrame) leanFrame = requestAnimationFrame(lean);
  }
  let parked = 0;
  function straighten() {
    aim.x = 0;
    aim.y = 0;
    wakeScenes();
  }
  function onMove(event: PointerEvent) {
    if (event.pointerType !== "mouse") return;
    if (full) {
      window.clearTimeout(parked);
      parked = window.setTimeout(straighten, 1600);
      const frame = root.getBoundingClientRect();
      aim.x = clamp(((event.clientX - frame.left) / frame.width) * 2 - 1);
      aim.y = clamp(((event.clientY - frame.top) / frame.height) * 2 - 1);
      wakeScenes();
    }
    const card = cardAt(event);
    if (!card) return letGo();
    take(card);
    track(event);
  }
  function onDown(event: PointerEvent) {
    const card = cardAt(event);
    if (!card) return;
    take(card);
    pressed = true;
    track(event);
  }
  function onUp(event: PointerEvent) {
    pressed = false;
    if (event.pointerType === "mouse" && held) track(event);
    else letGo();
  }
  function onLeave() {
    letGo();
    straighten();
  }

  const passive = { passive: true } as const;
  root.addEventListener("pointermove", onMove, passive);
  root.addEventListener("pointerdown", onDown, passive);
  root.addEventListener("pointerup", onUp, passive);
  root.addEventListener("pointercancel", letGo, passive);
  root.addEventListener("pointerleave", onLeave, passive);
  root.addEventListener("scroll", letGo, { capture: true, passive: true });
  const stopWatching = full ? watchScrolling(root, onSlow) : undefined;
  scenesOn = full;
  syncSensor();

  return () => {
    root.removeEventListener("pointermove", onMove);
    root.removeEventListener("pointerdown", onDown);
    root.removeEventListener("pointerup", onUp);
    root.removeEventListener("pointercancel", letGo);
    root.removeEventListener("pointerleave", onLeave);
    root.removeEventListener("scroll", letGo, true);
    stopWatching?.();
    window.clearTimeout(parked);
    letGo();
    scenesOn = false;
    syncSensor();
    straighten();
  };
}
