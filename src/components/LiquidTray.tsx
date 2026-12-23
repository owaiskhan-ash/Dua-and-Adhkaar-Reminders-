import {
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
  type RefObject,
} from "react";
import { LiquidFilter } from "./LiquidFilter";
import { canRefract, roundRefractionMap } from "@/lib/liquid";

/** How a piece of liquid glass is shaped. The numbers drive the refraction map. */
export interface GlassLook {
  /** Corner radius in CSS px. It must match the element's border-radius. */
  radius: number;
  /** Width of the bending rim, in px. */
  bezel: number;
  /** How far the rim bends the picture behind it, in px. */
  shift: number;
  /** Magnification of the whole picture: 0.05 = 5% larger. */
  zoom?: number;
  blur?: number;
  split?: number;
}

/**
 * The floating docks in Reader and Memorize use the same optical glass as the main bottom dock
 * (`LENSES[0]` in liquid.ts): crystal clear with a gentle 1.5 px soften and strong edge bending.
 */
export const TRAY_LOOK: GlassLook = { radius: 32, bezel: 32, shift: 44, blur: 1.5, split: 0.07 };

/** A sliding or centered lens inside a dock (matches `LENSES[1]` in liquid.ts). */
export const LENS_LOOK: GlassLook = {
  radius: 999,
  bezel: 22,
  shift: 24,
  zoom: 0.07,
  blur: 0.5,
  split: 0.06,
};

/** Unique, CSS-safe id for this instance's lens filter. */
function useFilterId() {
  return `tray-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
}

/** Measures the glass layer itself, so the refraction always fits whatever size the bar takes. */
function useGlassBox() {
  const ref = useRef<HTMLSpanElement>(null);
  const [box, setBox] = useState<{ width: number; height: number } | null>(null);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = () => {
      const { width, height } = element.getBoundingClientRect();
      const rounded = { width: Math.round(width), height: Math.round(height) };
      setBox((previous) =>
        previous && previous.width === rounded.width && previous.height === rounded.height
          ? previous
          : rounded
      );
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, box] as const;
}

function useGlassMap(box: { width: number; height: number } | null, look: GlassLook) {
  const { radius, bezel, shift, zoom = 0 } = look;
  return useMemo(() => {
    if (!canRefract() || !box || box.width < 8 || box.height < 8) return null;
    return roundRefractionMap({
      width: box.width,
      height: box.height,
      radius: Math.min(radius, box.width / 2, box.height / 2),
      bezel,
      shift,
      zoom,
    });
  }, [box, radius, bezel, shift, zoom]);
}

function backdrop(id: string, saturation: number): CSSProperties {
  const value = `url(#${id}) saturate(${saturation})`;
  return { backdropFilter: value, WebkitBackdropFilter: value };
}

interface TrayProps extends Omit<HTMLAttributes<HTMLDivElement>, "children" | "className"> {
  look: GlassLook;
  className?: string;
  rootRef?: RefObject<HTMLDivElement | null>;
  children?: ReactNode;
}

/**
 * A floating dock of liquid glass, the same material as the main bottom dock: clear, edge-lit,
 * and bending what scrolls behind it. The glass sits on its own layer under the content, so the
 * labels and controls are never distorted. On browsers that cannot bend a backdrop, the CSS
 * falls back to frosted glass.
 */
export function LiquidTray({ look, className = "", rootRef, children, ...rest }: TrayProps) {
  const [glass, box] = useGlassBox();
  const map = useGlassMap(box, look);
  const filterId = useFilterId();
  return (
    <div ref={rootRef} className={`liquid-tray ${className}`.trim()} {...rest}>
      {map && box ? (
        <svg className="glass-defs" aria-hidden="true" focusable="false">
          <defs>
            <LiquidFilter
              id={filterId}
              href={map.href}
              width={box.width}
              height={box.height}
              blur={look.blur ?? 1.5}
              split={look.split ?? 0.07}
              reach={map.reach}
            />
          </defs>
        </svg>
      ) : null}
      <span
        ref={glass}
        className="tray-glass"
        style={map ? backdrop(filterId, 1.8) : undefined}
        aria-hidden="true"
      />
      {children}
    </div>
  );
}

interface LensProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children" | "className"> {
  look: GlassLook;
  className?: string;
  /** The element that shifts around; used for spring animations and drag measurements. */
  rootRef?: RefObject<HTMLSpanElement | null>;
  children?: ReactNode;
}

/**
 * A smaller piece of the same glass that sits or slides inside a dock, the way the dock's lens
 * moves between tabs. It bends what is behind it while keeping its contents crisp above the glass.
 */
export function LiquidLens({ look, className = "", rootRef, children, ...rest }: LensProps) {
  const [glass, box] = useGlassBox();
  const map = useGlassMap(box, look);
  const filterId = useFilterId();
  return (
    <span ref={rootRef} className={`liquid-lens ${className}`.trim()} {...rest}>
      {map && box ? (
        <svg className="glass-defs" aria-hidden="true" focusable="false">
          <defs>
            <LiquidFilter
              id={filterId}
              href={map.href}
              width={box.width}
              height={box.height}
              blur={look.blur ?? 0.5}
              split={look.split ?? 0.06}
              reach={map.reach}
            />
          </defs>
        </svg>
      ) : null}
      <span
        ref={glass}
        className="lens-glass"
        style={map ? backdrop(filterId, 1.35) : undefined}
        aria-hidden="true"
      />
      {children ? <span className="lens-content">{children}</span> : null}
    </span>
  );
}
