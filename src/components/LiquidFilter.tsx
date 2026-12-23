import { Fragment } from "react";

/** Colour matrices that keep a single channel: red, green, blue. */
const ONLY = [
  "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0",
  "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0",
  "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0",
];

/**
 * One `backdrop-filter` lens: a displacement map bends what is behind the glass, with red, green
 * and blue bent by slightly different amounts so the rim picks up a faint colour fringe. The dock's
 * filters live in a single hidden SVG; trays and their lenses render their own because they are
 * measured at run time.
 */
export function LiquidFilter({
  id,
  href,
  width,
  height,
  blur,
  split,
  reach,
}: {
  id: string;
  href: string;
  width: number;
  height: number;
  blur: number;
  split: number;
  reach: number;
}) {
  return (
    <filter
      id={id}
      filterUnits="userSpaceOnUse"
      x="0"
      y="0"
      width={width}
      height={height}
      colorInterpolationFilters="sRGB"
    >
      <feImage
        href={href}
        x="0"
        y="0"
        width={width}
        height={height}
        preserveAspectRatio="none"
        result="map"
      />
      <feGaussianBlur in="SourceGraphic" stdDeviation={blur} result="soft" />
      {ONLY.map((values, index) => (
        <Fragment key={values}>
          <feDisplacementMap
            in="soft"
            in2="map"
            scale={reach * 2 * (1 + (index - 1) * split)}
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
