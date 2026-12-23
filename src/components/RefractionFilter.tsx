import { Fragment } from "react";
import { reach, type Lens } from "@/lib/liquid";

/** Colour matrices that keep a single channel: red, green, blue. */
const ONLY = [
  "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0",
  "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0",
  "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0",
];

/**
 * The optical filter behind every piece of liquid glass: a displacement map tells each point how
 * far to look sideways and up or down, so the rim bends whatever is behind it. Red, green and blue
 * are bent by slightly different amounts and then put back together, which is the faint colour
 * fringe you see at the edge of real glass.
 */
export function RefractionFilter({ lens, map }: { lens: Lens; map: string }) {
  return (
    <filter
      id={lens.id}
      filterUnits="userSpaceOnUse"
      x="0"
      y="0"
      width={lens.width}
      height={lens.height}
      colorInterpolationFilters="sRGB"
    >
      <feImage
        href={map}
        x="0"
        y="0"
        width={lens.width}
        height={lens.height}
        preserveAspectRatio="none"
        result="map"
      />
      <feGaussianBlur in="SourceGraphic" stdDeviation={lens.blur} result="soft" />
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
  );
}
