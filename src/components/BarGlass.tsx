import { useEffect, useState, type RefObject } from "react";
import { RefractionFilter } from "./RefractionFilter";
import { canRefract, refractionMap, type Lens } from "@/lib/liquid";

/**
 * Refraction for a floating bar (the reader's controls, the memorize controls).
 *
 * The dock's filter is a fixed size because the dock is. A bar's width follows the phone, and an
 * SVG filter region is fixed in px, so the map is drawn again whenever the bar resizes. Until the
 * first map is ready — and on browsers that cannot run a filter on a backdrop at all — the bar
 * keeps the plain frosted blur from glass.css, and a phone that is set to the light effects also
 * falls back to it.
 */
export function BarGlass({ id, target }: { id: string; target: RefObject<HTMLElement | null> }) {
  const [lens, setLens] = useState<{ spec: Lens; map: string } | null>(null);

  useEffect(() => {
    const bar = target.current;
    if (!bar || !canRefract()) return;

    const draw = () => {
      const { width, height } = bar.getBoundingClientRect();
      const spec: Lens = {
        id,
        width: Math.round(width),
        height: Math.round(height),
        bezel: 26,
        shift: 34,
        zoom: 0,
        blur: 1.2,
        split: 0.07,
      };
      const cheap = document.documentElement.dataset.fx === "lite" || spec.width < 80 || spec.height < 40;
      if (cheap) {
        setLens(null);
        bar.style.removeProperty("backdrop-filter");
        bar.style.removeProperty("-webkit-backdrop-filter");
        return;
      }
      setLens({ spec, map: refractionMap(spec) });
      bar.style.backdropFilter = `url(#${id}) saturate(1.8)`;
      bar.style.setProperty("-webkit-backdrop-filter", `url(#${id}) saturate(1.8)`);
    };

    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(bar);
    // the light-effects setting is written on <html>; watch it and redraw when it changes
    const root = document.documentElement;
    const watch = new MutationObserver(draw);
    watch.observe(root, { attributes: true, attributeFilter: ["data-fx"] });
    return () => {
      observer.disconnect();
      watch.disconnect();
      bar.style.removeProperty("backdrop-filter");
      bar.style.removeProperty("-webkit-backdrop-filter");
    };
  }, [id, target]);

  if (!lens) return null;
  return (
    <svg className="glass-defs" aria-hidden="true">
      <defs>
        <RefractionFilter lens={lens.spec} map={lens.map} />
      </defs>
    </svg>
  );
}
