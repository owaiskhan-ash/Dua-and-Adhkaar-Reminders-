import type { CSSProperties } from "react";
import { ART } from "@/lib/assets";

/* Positions are percentages of the painting; the third number is a delay in seconds. */
const STARS = [
  [71.1, 19.2, 0.2],
  [87.3, 16, 1.4],
  [94.7, 39.5, 0.8],
  [66.4, 49.5, 2.1],
  [80.3, 55.7, 1.1],
  [60.4, 32.4, 2.6],
  [91.5, 23.1, 1.9],
];
const MOTES = [
  [24, 74, 0.9],
  [40, 84, 2.3],
  [57, 70, 1.5],
  [71, 80, 3.1],
  [84, 68, 0.4],
];

const place = ([x, y, delay]: number[]) =>
  ({ left: `${x}%`, top: `${y}%`, "--delay": `${delay}s` }) as CSSProperties;

/**
 * The banner paintings, cut into planes that sit at different depths. Each plane shifts by its
 * own amount as the viewing angle changes (--px / --py, see lib/depth.ts), so the arch works like
 * a real window: the sun hides behind the dunes and the olive branch hangs in front.
 */
export function Diorama({ morning, dark }: { morning: boolean; dark: boolean }) {
  const art = dark ? ART.dark : ART.light;

  if (morning) {
    return (
      <div className="diorama" aria-hidden="true">
        <div className="window">
          <div className="arch">
            <img className="plane p-sky" src={art.morningSky} alt="" />
            <span className="plane p-sun">
              <i />
            </span>
            <img className="plane p-land" src={art.morningLand} alt="" />
            <img className="plane p-dune" src={art.morningDune} alt="" />
            {MOTES.map((mote) => (
              <i key={mote[0]} className="mote" style={place(mote)} />
            ))}
          </div>
          <img className="plane p-olive" src={art.olive} alt="" />
        </div>
      </div>
    );
  }

  return (
    <div className="diorama" aria-hidden="true">
      <div className="nightfall">
        <img className="plane p-night" src={art.eveningSky} alt="" />
        <div className="plane p-stars">
          {STARS.map((star) => (
            <i key={star[0]} className="star" style={place(star)} />
          ))}
          <i className="comet" />
        </div>
        <span className="plane p-moon">
          <img src={ART.moon} alt="" />
        </span>
        <img className="plane p-cloud" src={art.eveningCloud} alt="" />
        <img className="plane p-ground" src={art.eveningGround} alt="" />
        <i className="plane p-lamp" />
      </div>
    </div>
  );
}
