import type { CSSProperties } from "react";
import { Icon } from "./Icon";
import { isDone } from "@/lib/logic";
import type { DuaView } from "@/lib/types";

const RADIUS = 11;
const AROUND = 2 * Math.PI * RADIUS; // matches `ring-in` in library.css

/** How much of a collection has been read today: a ring that closes, then a tick inside it. */
function Ring({ part }: { part: number }) {
  return (
    <svg className="tring" viewBox="0 0 28 28" aria-hidden="true">
      <circle cx="14" cy="14" r={RADIUS} />
      {part > 0 ? (
        <circle
          className="tring-on"
          cx="14"
          cy="14"
          r={RADIUS}
          strokeDasharray={AROUND}
          strokeDashoffset={AROUND * (1 - part)}
        />
      ) : null}
      {part >= 1 ? <path className="tring-ok" d="m9.7 14.4 2.9 2.9 5.7-6.1" /> : null}
    </svg>
  );
}

interface TileProps {
  title: string;
  /** Soft 3D studio illustration (RGBA WebP cutout), drawn directly on the card. */
  picture: string;
  /** The collection's own colour: ring, progress and ambient glow. */
  accent: string;
  entries: DuaView[];
  variant?: "feature" | "wide";
  /** Position in the grid. Tiles spring in one after another. */
  order: number;
  note?: string;
  onClick: () => void;
}

/** One collection in the Library. The artwork is the hero; the rest is quiet. */
export function Tile({
  title,
  picture,
  accent,
  entries,
  variant,
  order,
  note,
  onClick,
}: TileProps) {
  const total = entries.length;
  const done = entries.filter(isDone).length;
  const part = total ? done / total : 0;
  const status =
    total > 0 && done === total
      ? "All read"
      : done > 0
        ? `${done} of ${total} read`
        : total === 1
          ? "1 dua"
          : `${total} duas`;

  return (
    <button
      type="button"
      className={variant ? `tile ${variant}` : "tile"}
      data-tilt={variant === "wide" ? "5" : variant === "feature" ? "7" : "9"}
      style={{ "--accent": accent, "--i": order } as CSSProperties}
      onClick={onClick}
    >
      <span className="tsheen" aria-hidden="true" />
      {variant === "feature" ? (
        <>
          <span className="ftext">
            <span className="tt">{title}</span>
            <span className="fprog">
              <span className="ftrack" aria-hidden="true">
                <i style={{ scale: part }} />
              </span>
              <span className="ts">{status}</span>
            </span>
            {note ? (
              <span className="tnote">
                <Icon name="bell" size={12} />
                {note}
              </span>
            ) : null}
          </span>
          <span className="tart" aria-hidden="true">
            <img src={picture} alt="" decoding="async" draggable={false} />
          </span>
        </>
      ) : (
        <>
          <span className="tart" aria-hidden="true">
            <img src={picture} alt="" decoding="async" draggable={false} />
          </span>
          <Ring part={part} />
          <span className="tmeta">
            <span className="tt">{title}</span>
            <span className="ts">{status}</span>
          </span>
          {variant === "wide" ? (
            <span className="chev">
              <Icon name="chevR" size={18} />
            </span>
          ) : null}
        </>
      )}
    </button>
  );
}
