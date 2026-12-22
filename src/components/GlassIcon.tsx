import { Fragment, useLayoutEffect, useMemo, type ReactNode } from "react";
import { canRefract, LENSES, reach, refractionMap } from "@/lib/liquid";

/** Colour matrices that keep a single channel: red, green, blue. */
const ONLY = [
  "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0",
  "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0",
  "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0",
];

function Fade({
  id,
  from,
  to,
  fromAlpha = 1,
  toAlpha = 1,
  slant = 0,
}: {
  id: string;
  from: string;
  to: string;
  fromAlpha?: number;
  toAlpha?: number;
  slant?: number;
}) {
  return (
    <linearGradient id={id} x1={0} y1={0} x2={slant} y2={1}>
      <stop offset="0" stopColor={from} stopOpacity={fromAlpha} />
      <stop offset="1" stopColor={to} stopOpacity={toAlpha} />
    </linearGradient>
  );
}

/**
 * Hidden SVG holding what the rest of the app refers to by id: the colours of the glass icons and
 * the filters that make the dock bend what is behind it. Rendered once.
 */
export function GlassDefs() {
  const lenses = useMemo(
    () => (canRefract() ? LENSES.map((lens) => ({ ...lens, map: refractionMap(lens) })) : []),
    []
  );
  useLayoutEffect(() => {
    document.documentElement.toggleAttribute("data-liquid", lenses.length > 0);
  }, [lenses]);

  return (
    <svg className="glass-defs" aria-hidden="true">
      <defs>
        <Fade id="gi-sun" from="#FFDF7E" to="#F2831C" />
        <Fade id="gi-dune" from="#FFF8EA" to="#FFBE68" fromAlpha={0.94} toAlpha={0.62} />
        <Fade id="gi-moon" from="#B7C6FF" to="#4F61CC" slant={0.7} />
        <Fade id="gi-cloud" from="#FFFFFF" to="#AEBBFF" fromAlpha={0.95} toAlpha={0.58} />
        <Fade id="gi-cover" from="#43BC90" to="#14573F" slant={0.4} />
        <Fade id="gi-page" from="#FFFFFF" to="#B5E5CF" fromAlpha={0.96} toAlpha={0.74} />
        <Fade id="gi-edge" from="#FFFFFF" to="#FFFFFF" toAlpha={0.15} />
      </defs>
      {lenses.map((lens) => (
        <filter
          key={lens.id}
          id={lens.id}
          filterUnits="userSpaceOnUse"
          x="0"
          y="0"
          width={lens.width}
          height={lens.height}
          colorInterpolationFilters="sRGB"
        >
          <feImage
            href={lens.map}
            x="0"
            y="0"
            width={lens.width}
            height={lens.height}
            preserveAspectRatio="none"
            result="map"
          />
          <feGaussianBlur in="SourceGraphic" stdDeviation={lens.blur} result="soft" />
          {/* Red, green and blue are bent by slightly different amounts, then put back together. */}
          {ONLY.map((values, index) => (
            <Fragment key={values}>
              <feDisplacementMap
                in="soft"
                in2="map"
                scale={reach(lens) * 2 * (1 + (index - 1) * lens.split)}
                xChannelSelector="R"
                yChannelSelector="G"
              />
              <feColorMatrix values={values} result={`only${index}`} />
            </Fragment>
          ))}
          <feBlend in="only0" in2="only1" mode="screen" />
          <feBlend in2="only2" mode="screen" />
        </filter>
      ))}
    </svg>
  );
}

export type GlassIconName = "morning" | "evening" | "library";

/* Each icon is a coloured shape with a sheet of clear glass in front of it. 32 px grid. */
const ART: Record<GlassIconName, ReactNode> = {
  morning: (
    <>
      <path
        d="M16 2.8v2.7M6.3 6.8l1.9 1.9M25.7 6.8l-1.9 1.9M2.6 16.2h2.7M26.7 16.2h2.7"
        stroke="#F59A2B"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="16" cy="16.2" r="7.2" fill="url(#gi-sun)" />
      <ellipse cx="13.6" cy="12.7" rx="2.7" ry="1.6" fill="#fff" opacity=".6" />
      <path
        d="M3.4 22.6c3.9-3 7.7-3.1 12-1.2 4.4 2 8.6 1.6 13.2-1.4v5.4a3.8 3.8 0 0 1-3.8 3.8H7.2a3.8 3.8 0 0 1-3.8-3.8z"
        fill="url(#gi-dune)"
        stroke="url(#gi-edge)"
        strokeWidth=".9"
      />
    </>
  ),
  evening: (
    <>
      <path d="M25.6 16.3A11.5 11.5 0 1 1 13.1 3.8a9 9 0 0 0 12.5 12.5z" fill="url(#gi-moon)" />
      <path d="M8.2 8.6a8.6 8.6 0 0 0-2.6 5.6" stroke="#fff" strokeOpacity=".6" strokeWidth="1.5" strokeLinecap="round" />
      <path d="m23.4 3.6 1.2 2.9 2.9 1.2-2.9 1.2-1.2 2.9-1.2-2.9-2.9-1.2 2.9-1.2z" fill="#FFCF6B" />
      <path
        d="M14 28.6a4.4 4.4 0 0 1-.3-8.8 6 6 0 0 1 11.5-1.1 5 5 0 0 1 .3 9.9z"
        fill="url(#gi-cloud)"
        stroke="url(#gi-edge)"
        strokeWidth=".9"
      />
    </>
  ),
  library: (
    <>
      <path
        d="M3.4 9.2c4.4-1.5 8.8-1.1 12.6 1.7 3.8-2.8 8.2-3.2 12.6-1.7v16.6c-4.4-1.4-8.8-.9-12.6 1.9-3.8-2.8-8.2-3.3-12.6-1.9z"
        fill="url(#gi-cover)"
      />
      <path d="M6.2 6.1c3.7-.8 7-.2 9.8 2.1v15.9c-2.8-2-6.1-2.7-9.8-2z" fill="url(#gi-page)" />
      <path d="M25.8 6.1c-3.7-.8-7-.2-9.8 2.1v15.9c2.8-2 6.1-2.7 9.8-2z" fill="url(#gi-page)" />
      <path
        d="M9 11.3c1.6-.1 3 .1 4.3.8M9 15.2c1.6-.1 3 .1 4.3.8M18.7 16c1.3-.7 2.7-.9 4.3-.8"
        stroke="#1D6E53"
        strokeOpacity=".6"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path d="M19.8 6.4v7.4l1.7-1.4 1.7 1.2V5.8c-1.2 0-2.3.2-3.4.6z" fill="#F0A93A" />
    </>
  ),
};

/** Full-colour icon for the three parts of the app: the dock, the reader and the reminders. */
export function GlassIcon({ name }: { name: GlassIconName }) {
  return (
    <svg className="glass-icon" viewBox="0 0 32 32" fill="none" aria-hidden="true" focusable="false">
      {ART[name]}
    </svg>
  );
}
