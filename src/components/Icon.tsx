/* Glass line icons: a crisp outline over a see-through fill of the same colour, so they look cut from
   the same material as the surfaces they sit on. `class="tint"` marks the fill (see glass.css).
   All drawn on a 24 px grid. */
const HEART =
  "M12 20.3S3.2 15.4 3.2 8.9A4.7 4.7 0 0 1 12 6.7a4.7 4.7 0 0 1 8.8 2.2c0 6.5-8.8 11.4-8.8 11.4z";
const MOON = "M20.6 13.4A8.8 8.8 0 1 1 11 3.7a6.9 6.9 0 0 0 9.6 9.7z";
const GEAR =
  "M10.3 5.0L10.5 2.5L13.5 2.5L13.7 5.0L15.7 5.8L17.6 4.2L19.8 6.4L18.2 8.3L19.0 10.3L21.5 10.5L21.5 13.5L19.0 13.7L18.2 15.7L19.8 17.6L17.6 19.8L15.7 18.2L13.7 19.0L13.5 21.5L10.5 21.5L10.3 19.0L8.3 18.2L6.4 19.8L4.2 17.6L5.8 15.7L5.0 13.7L2.5 13.5L2.5 10.5L5.0 10.3L5.8 8.3L4.2 6.4L6.4 4.2L8.3 5.8z";
const SHIELD = "M12 21.4c5-1.9 7.7-4.9 7.7-9.7V6L12 3 4.3 6v5.7c0 4.8 2.7 7.8 7.7 9.7z";
const HOME = "M3.7 10.7 12 3.5l8.3 7.2v7.9a2.2 2.2 0 0 1-2.2 2.2H5.9a2.2 2.2 0 0 1-2.2-2.2z";
const LEAF = "M19.8 4.2c.7 6.8-1.3 14.9-9.2 14.9A6.2 6.2 0 0 1 4.3 13c0-6.2 6.9-8.6 15.5-8.8z";
const BELL = "M6 10.2a6 6 0 0 1 12 0c0 5.2 2.1 6.7 2.1 6.7H3.9S6 15.4 6 10.2z";
const PENCIL = "m4 20 .9-4.1L16.2 4.6a2.25 2.25 0 0 1 3.2 3.2L8.1 19.1z";
const SHIRT =
  "M15.7 3.3a3.8 3.8 0 0 1-7.4 0L3.6 5.5a1.6 1.6 0 0 0-.8 2l1.2 3.7 2.8-.7v8.3a2 2 0 0 0 2 2h6.4a2 2 0 0 0 2-2v-8.3l2.8.7 1.2-3.7a1.6 1.6 0 0 0-.8-2z";
const LEFT_PAGE = "M2.8 4.5h5.4A3.8 3.8 0 0 1 12 8.3V20a3.1 3.1 0 0 0-3.1-3.1H2.8z";
const RIGHT_PAGE = "M21.2 4.5h-5.4A3.8 3.8 0 0 0 12 8.3V20a3.1 3.1 0 0 1 3.1-3.1h6.1z";
const STAR = "m10.4 3.9 1.8 4.9 4.9 1.8-4.9 1.8-1.8 4.9-1.8-4.9-4.9-1.8 4.9-1.8z";

/** An outline with its own shape as the fill behind it. */
const glass = (d: string) => `<path class="tint" d="${d}"/><path d="${d}"/>`;
const solid = (d: string) => `<path fill="currentColor" stroke="none" d="${d}"/>`;

const PATHS = {
  sun: '<circle class="tint" cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="3.9"/><path d="M12 2.4v1.7M12 19.9v1.7M2.4 12h1.7M19.9 12h1.7M5.2 5.2l1.2 1.2M17.6 17.6l1.2 1.2M5.2 18.8l1.2-1.2M17.6 6.4l1.2-1.2"/>',
  moon: glass(MOON),
  moonstar: glass(MOON) + solid("m17.7 2.8.8 2.1 2.1.8-2.1.8-.8 2.1-.8-2.1-2.1-.8 2.1-.8z"),
  book: `${glass("M4.6 19V5.4a2.8 2.8 0 0 1 2.8-2.8h12v13.6h-12A2.8 2.8 0 0 0 4.6 19z")}<path d="M4.6 19a2.6 2.6 0 0 0 2.8 2.4h12v-5.2"/><path d="M9 6.9h6"/>`,
  "book-open": glass(LEFT_PAGE) + glass(RIGHT_PAGE),
  heart: glass(HEART),
  "heart-fill": solid(HEART),
  gear: `${glass(GEAR)}<circle cx="12" cy="12" r="3"/>`,
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle class="tint" cx="10.8" cy="10.8" r="6.6"/><circle cx="10.8" cy="10.8" r="6.6"/><path d="m20.4 20.4-4.8-4.8"/>',
  x: '<path d="M17.5 6.5l-11 11M6.5 6.5l11 11"/>',
  check: '<path d="M19.5 6.8 9.6 16.9l-5.1-5"/>',
  refresh:
    '<path d="M20.6 4.6v4.8h-4.8M3.4 19.4v-4.8h4.8"/><path d="M5 9.2a7.6 7.6 0 0 1 12.5-2.7l3.1 2.9M19 14.8a7.6 7.6 0 0 1-12.5 2.7l-3.1-2.9"/>',
  chevR: '<path d="m9.2 5.8 6.2 6.2-6.2 6.2"/>',
  chevL: '<path d="m14.8 5.8-6.2 6.2 6.2 6.2"/>',
  arrowL: '<path d="M19.4 12H4.9M11.3 5.4 4.7 12l6.6 6.6"/>',
  arrowR: '<path d="M4.6 12h14.5M12.7 5.4l6.6 6.6-6.6 6.6"/>',
  calendar:
    '<path class="tint" d="M3.2 10V8a3.6 3.6 0 0 1 3.6-3.6h10.4A3.6 3.6 0 0 1 20.8 8v2z"/><rect x="3.2" y="4.4" width="17.6" height="16.4" rx="3.6"/><path d="M3.4 10h17.2M8 2.6v3.6M16 2.6v3.6M8 14.2h.01M12 14.2h.01M16 14.2h.01M8 17.4h.01M12 17.4h.01"/>',
  shield: `${glass(SHIELD)}<path class="tint" d="M12 3v18.4c5-1.9 7.7-4.9 7.7-9.7V6z"/>`,
  home: `${glass(HOME)}<path d="M9.4 20.6v-5a2.6 2.6 0 0 1 5.2 0v5"/>`,
  sparkles: glass(STAR) + solid("m18.4 14.2.9 2.4 2.4.9-2.4.9-.9 2.4-.9-2.4-2.4-.9 2.4-.9z"),
  leaf: `${glass(LEAF)}<path d="M4 20.6c2.5-4.5 5.9-7.6 10.3-9.6"/>`,
  bell: `${glass(BELL)}<path d="M9.8 20a2.5 2.5 0 0 0 4.4 0"/>`,
  clock: '<circle class="tint" cx="12" cy="12" r="8.8"/><circle cx="12" cy="12" r="8.8"/><path d="M12 7.2V12l3 1.9"/>',
  edit: `${glass(PENCIL)}<path d="m14.3 6.6 3.1 3.1"/>`,
  trash: `${glass("M5.8 7h12.4l-.8 11.7a2.2 2.2 0 0 1-2.2 2.1H8.8a2.2 2.2 0 0 1-2.2-2.1z")}<path d="M3.8 7h16.4M9 6.8V5a1.8 1.8 0 0 1 1.8-1.8h2.4A1.8 1.8 0 0 1 15 5v1.8M10.2 11.2v5.4M13.8 11.2v5.4"/>`,
  circle: '<circle class="tint" cx="12" cy="12" r="8.6"/><circle cx="12" cy="12" r="8.6"/>',
  twilight:
    '<path class="tint" d="M6.4 16.2a5.6 5.6 0 0 1 11.2 0z"/><path d="M6.4 16.2a5.6 5.6 0 0 1 11.2 0"/><path d="M2.6 16.2h18.8M6.6 20h10.8M12 4.4v2.4M4.4 8.2l1.7 1.7M19.6 8.2l-1.7 1.7"/>',
  shirt: glass(SHIRT),
  brightness: `<circle cx="12" cy="12" r="8.6"/>${solid("M12 3.4a8.6 8.6 0 0 1 0 17.2z")}`,
  eye: `${glass("M2.3 12s3.5-6.4 9.7-6.4 9.7 6.4 9.7 6.4-3.5 6.4-9.7 6.4S2.3 12 2.3 12z")}<circle cx="12" cy="12" r="2.9"/>`,
  shuffle:
    '<path d="M3.4 7.2h3.2a4.400 4.400 0 0 1 3.700 2l3.400 5.600a4.400 4.400 0 0 0 3.700 2h3.200M17.800 4.400l2.800 2.800-2.800 2.800M17.800 14l2.800 2.800-2.800 2.800M3.400 16.800h3.200a4.400 4.400 0 0 0 2.400-.700M14.900 7.900a4.400 4.400 0 0 1 2.500-.700h3.200"/>',
  play: solid("M7.2 5.5a1.4 1.4 0 0 1 2.2-1.2l9.5 6.3a1.7 1.7 0 0 1 0 2.8l-9.5 6.3a1.4 1.4 0 0 1-2.2-1.2z"),
  pause: solid("M7 5.2h3.2v13.6H7zM13.8 5.2H17v13.6h-3.2z"),
} satisfies Record<string, string>;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 22 }: { name: IconName | string; size?: number }) {
  return (
    <svg
      className="ic"
      style={{ width: size, height: size }}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      // Small icons need a slightly heavier line to keep the same weight on screen.
      strokeWidth={size < 18 ? 2 : 1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      dangerouslySetInnerHTML={{ __html: PATHS[name as IconName] ?? PATHS.circle }}
    />
  );
}
