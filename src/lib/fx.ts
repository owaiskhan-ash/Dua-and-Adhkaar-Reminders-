/**
 * Small one-off effects: the ripple on a count, gold sparks on completion, a pop on an icon.
 * They use the Web Animations API with transform + opacity only, so they run on the graphics chip,
 * and every element they create removes itself when it is done.
 */

const enabled = () => document.documentElement.dataset.fx !== "off";

/** Centre of `origin` in the coordinates of the effects layer (the last child of the phone). */
function locate(origin: Element) {
  const layer = document.querySelector<HTMLElement>(".fx-layer");
  if (!layer) return null;
  const frame = layer.getBoundingClientRect();
  const box = origin.getBoundingClientRect();
  return {
    layer,
    x: box.left + box.width / 2 - frame.left,
    y: box.top + box.height / 2 - frame.top,
    size: box.width,
  };
}

function play(
  layer: HTMLElement,
  node: HTMLElement,
  frames: Keyframe[],
  options: KeyframeAnimationOptions
) {
  layer.append(node);
  const remove = () => node.remove();
  node.animate(frames, options).finished.then(remove, remove);
}

/** A ring that spreads outwards from a button, like a drop in still water. */
export function ripple(origin: Element, colour: string) {
  const at = enabled() ? locate(origin) : null;
  if (!at) return;
  const wave = document.createElement("i");
  wave.className = "wave";
  wave.style.cssText = `left:${at.x}px;top:${at.y}px;width:${at.size}px;height:${at.size}px;margin:${-at.size / 2}px;border-color:${colour}`;
  play(
    at.layer,
    wave,
    [
      { transform: "scale(.82)", opacity: 0.75 },
      { transform: "scale(1.55)", opacity: 0 },
    ],
    { duration: 520, easing: "cubic-bezier(.15,.7,.3,1)" }
  );
}

/** Sparks thrown out from a point, then falling and fading. */
export function sparks(origin: Element, colours: string[], count = 14, reach = 62) {
  const at = enabled() ? locate(origin) : null;
  if (!at) return;
  for (let index = 0; index < count; index += 1) {
    const angle = ((index + Math.random() * 0.6) / count) * Math.PI * 2;
    const distance = reach * (0.65 + Math.random() * 0.55);
    const x = Math.cos(angle) * distance;
    const y = Math.sin(angle) * distance;
    const spark = document.createElement("i");
    spark.className = "spark";
    spark.style.cssText = `left:${at.x}px;top:${at.y}px;background:${colours[index % colours.length]}`;
    play(
      at.layer,
      spark,
      [
        { transform: "translate3d(0,0,0) scale(.3)", opacity: 1 },
        {
          transform: `translate3d(${x}px,${y}px,0) scale(1)`,
          opacity: 1,
          offset: 0.55,
          easing: "ease-in",
        },
        { transform: `translate3d(${x * 1.15}px,${y * 1.1 + 16}px,0) scale(.2)`, opacity: 0 },
      ],
      { duration: 620 + Math.random() * 220, easing: "cubic-bezier(.1,.8,.3,1)" }
    );
  }
}

/** A quick springy bump for a number or an icon. */
export function pop(element: Element | null, size = 1.24) {
  if (!element || !enabled()) return;
  element.animate(
    [
      { transform: "scale(1)" },
      { transform: `scale(${size})`, offset: 0.35 },
      { transform: "scale(1)" },
    ],
    { duration: 300, easing: "cubic-bezier(.25,.9,.35,1)" }
  );
}
