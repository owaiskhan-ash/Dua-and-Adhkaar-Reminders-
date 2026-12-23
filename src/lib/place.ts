/**
 * Remembers where a list was scrolled to, so that stepping back lands on the same card.
 *
 * Cards far off screen are not laid out (see `.slot` in depth.css), so the browser only has a
 * guess for their height. The real heights are kept here and handed back as placeholders,
 * otherwise everything below a wrong guess would end up in a different spot.
 */
interface Place {
  top: number;
  slot?: string;
  offset: number;
}

const places = new Map<string, Place>();
const heights = new Map<number, number>();
const GAP = 10; // the slot's bottom padding

/** Placeholder size for a card that has been on screen before. */
export function knownHeight(id: number): string | undefined {
  const height = heights.get(id);
  return height === undefined ? undefined : `auto ${height}px`;
}

/** Distance from the top of the list's content, ignoring any 3D transform in progress. */
function topOf(slot: HTMLElement, list: HTMLElement): number {
  let top = 0;
  let node: HTMLElement | null = slot;
  while (node && node !== list) {
    top += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return top;
}

/** Call just before leaving a screen. */
export function rememberPlace() {
  const list = document.querySelector<HTMLElement>("#app .scroll");
  const key = list?.dataset.place;
  if (!list || !key) return;
  const place: Place = { top: list.scrollTop, offset: 0 };
  for (const slot of list.querySelectorAll<HTMLElement>("[data-slot]")) {
    const height = slot.offsetHeight;
    heights.set(Number(slot.dataset.slot), height - GAP);
    if (place.slot !== undefined) continue;
    const top = topOf(slot, list);
    if (top + height > place.top + 1) {
      place.slot = slot.dataset.slot;
      place.offset = top - place.top;
    }
  }
  places.set(key, place);
}

export function restorePlace(list: HTMLElement, key: string) {
  const place = places.get(key);
  list.scrollTop = place?.top ?? 0;
  if (!place?.top || !place.slot) return;
  const slot = list.querySelector<HTMLElement>(`[data-slot="${place.slot}"]`);
  if (!slot) return;
  const align = () => {
    list.scrollTop = topOf(slot, list) - place.offset;
  };
  align();
  // Once more after the first frame, in case the text size or the screen width has changed.
  requestAnimationFrame(() => requestAnimationFrame(align));
}
