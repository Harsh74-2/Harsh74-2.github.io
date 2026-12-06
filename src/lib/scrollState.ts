// Shared, mutable scroll/pointer state. Written by the scroll listener in Home,
// read per-frame by the 3D scene and (indirectly) by the HUD rail.
// Mutable module state instead of React state: camera must never trigger re-renders.

export interface ScrollState {
  t: number; // 0..1 page scroll
  zones: { caps: number; projects: number; contact: number }; // 0..1 zone start fractions
  mouse: { x: number; y: number }; // -1..1 normalized
  reduced: boolean; // prefers-reduced-motion
  /** index of the project currently hovered (card or 3D panel), else null */
  hover: number | null;
}

export const scrollState: ScrollState = {
  t: 0,
  zones: { caps: 0.2, projects: 0.45, contact: 0.86 }, // corrected from DOM at mount
  mouse: { x: 0, y: 0 },
  reduced: false,
  hover: null,
};

/** Progress of `t` within a zone. */
export function zoneT(t: number, from: number, to: number): number {
  if (to <= from) return t >= to ? 1 : 0;
  return Math.min(1, Math.max(0, (t - from) / (to - from)));
}

export const smoothstep = (x: number): number => x * x * (3 - 2 * x);

/** Projects-zone visibility envelope: 0→1 fade-in at zone start, 1→0 out at contact. */
export function projectsVisibility(): number {
  const { t, zones } = scrollState;
  return (
    smoothstep(zoneT(t, zones.projects - 0.06, zones.projects + 0.03)) *
    (1 - smoothstep(zoneT(t, zones.contact - 0.02, zones.contact + 0.01)))
  );
}
