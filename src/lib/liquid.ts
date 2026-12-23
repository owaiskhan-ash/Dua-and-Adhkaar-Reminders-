/**
 * Liquid glass, the optical part.
 *
 * Glass with a rounded edge bends light: close to the rim you see what lies further in, squeezed
 * together. A browser can reproduce that with a displacement map used as a backdrop filter, which is
 * an image whose red and green channels say how far each point looks sideways and up or down.
 * The maps are drawn once at start-up; after that the graphics chip does all the work.
 */

export interface Lens {
  id: string;
  width: number;
  height: number;
  /** Width of the curved edge, in px. The middle of the glass is flat. */
  bezel: number;
  /** How far the rim bends the picture, in px. */
  shift: number;
  /** Magnification of the whole picture: 0.08 = 8% larger. */
  zoom: number;
  /** Softness of what is seen through the glass, in px. */
  blur: number;
  /** Glass bends blue more than red. This is that difference: the faint colour fringe at the rim. */
  split: number;
}

/** Sizes match .dock-glass and .dock-lens in glass.css. */
export const LENSES: Lens[] = [
  { id: "liquid-dock", width: 286, height: 64, bezel: 32, shift: 46, zoom: 0, blur: 1.3, split: 0.07 },
  { id: "liquid-lens", width: 158, height: 52, bezel: 24, shift: 26, zoom: 0.07, blur: 0.5, split: 0.06 },
];

/**
 * Only Chromium (Chrome, Edge, Samsung Internet, Android WebView) can run an SVG filter on a
 * backdrop. Other browsers accept the rule and then draw nothing, so it cannot be feature-tested.
 */
export function canRefract(): boolean {
  const data = (navigator as Navigator & { userAgentData?: { brands: { brand: string }[] } })
    .userAgentData;
  if (data) return data.brands.some(({ brand }) => brand === "Chromium");
  return /Chrome\/\d/.test(navigator.userAgent);
}

const GLASS = 1.5; // refractive index

/** How strongly light is bent at `u`, from 0 (the rim) to 1 (where the flat middle begins). */
function bend(u: number): number {
  // The surface is a squircle: steep at the rim, then quickly flat, like a drop of water.
  const v = 1 - u;
  const slope = v ** 3 / Math.max(1e-4, (1 - v ** 4) ** 0.75);
  const incoming = Math.atan(slope);
  const refracted = Math.asin(Math.sin(incoming) / GLASS);
  return Math.tan(incoming - refracted);
}
const STRONGEST = bend(0);

/** Furthest distance any point looks away from itself; the filter's `scale` is twice this. */
export const reach = (lens: Lens) => lens.shift + (lens.zoom * lens.width) / 2;

/** Draws the displacement map for a capsule-shaped piece of glass. */
export function refractionMap(lens: Lens): string {
  const { width, height, bezel, shift, zoom } = lens;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) return "";
  const image = context.createImageData(width, height);
  const radius = height / 2;
  const most = reach(lens);
  const channel = (offset: number) => Math.round(127.5 + (127.5 * offset) / most);

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const px = x + 0.5;
      const py = y + 0.5;
      // The line through the middle of the capsule; everything is measured from it.
      const spine = Math.min(width - radius, Math.max(radius, px));
      const dx = px - spine;
      const dy = py - radius;
      const distance = Math.hypot(dx, dy) || 1;
      const depth = Math.min(1, Math.max(0, (radius - distance) / bezel));
      const strength = (bend(depth) / STRONGEST) * shift;
      const at = (y * width + x) * 4;
      image.data[at] = channel((-dx / distance) * strength - (px - width / 2) * zoom);
      image.data[at + 1] = channel((-dy / distance) * strength - (py - radius) * zoom);
      image.data[at + 2] = 128;
      image.data[at + 3] = 255;
    }
  }
  context.putImageData(image, 0, 0);
  return canvas.toDataURL();
}

export interface RoundGlass {
  /** Size of the glass in CSS px. */
  width: number;
  height: number;
  /** Corner radius in px: half the height for a capsule, half the width for a circle. */
  radius: number;
  /** Width of the bending rim, in px. */
  bezel: number;
  /** How far the rim bends what is behind it, in px. */
  shift: number;
  /** Magnification of the whole picture: 0.05 = 5% larger. */
  zoom: number;
}

/**
 * Displacement map for glass of any rounded-rectangle shape. `refractionMap` above only handles
 * capsules of a fixed size (the dock); the floating bars and the sliding lenses come in different
 * sizes and corner radii, so this measures each point's distance from the nearest real edge.
 * Returns the map and the furthest it can displace, which is half the filter's `scale`.
 */
export function roundRefractionMap(glass: RoundGlass): { href: string; reach: number } {
  const { width, height, bezel, shift, zoom } = glass;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  const radius = Math.max(0, Math.min(glass.radius, width / 2, height / 2));
  const most = Math.max(1, shift + (zoom * Math.max(width, height)) / 2);
  if (!context) return { href: "", reach: most };
  const image = context.createImageData(width, height);
  const channel = (offset: number) =>
    Math.round(127.5 + (127.5 * Math.max(-most, Math.min(most, offset))) / most);
  const halfWidth = width / 2;
  const halfHeight = height / 2;
  /** The rectangle's core: the corners are circles of `radius` around its corners. */
  const coreX = halfWidth - radius;
  const coreY = halfHeight - radius;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const px = x + 0.5 - halfWidth;
      const py = y + 0.5 - halfHeight;
      const qx = Math.abs(px) - coreX;
      const qy = Math.abs(py) - coreY;
      // Outward normal of the nearest edge, and the signed distance to it (negative = inside).
      let nx: number;
      let ny: number;
      let signed: number;
      if (qx > 0 && qy > 0) {
        const length = Math.hypot(qx, qy) || 1;
        nx = (Math.sign(px) * qx) / length;
        ny = (Math.sign(py) * qy) / length;
        signed = length - radius;
      } else if (qx > qy) {
        nx = Math.sign(px) || 1;
        ny = 0;
        signed = qx - radius;
      } else {
        nx = 0;
        ny = Math.sign(py) || 1;
        signed = qy - radius;
      }
      const depth = Math.min(1, Math.max(0, -signed / bezel));
      const strength = (bend(depth) / STRONGEST) * shift;
      const at = (y * width + x) * 4;
      image.data[at] = channel(-nx * strength - px * zoom);
      image.data[at + 1] = channel(-ny * strength - py * zoom);
      image.data[at + 2] = 128;
      image.data[at + 3] = 255;
    }
  }
  context.putImageData(image, 0, 0);
  return { href: canvas.toDataURL(), reach: most };
}
