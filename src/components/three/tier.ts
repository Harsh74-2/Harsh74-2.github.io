// Device tiering: identical content, reduced fidelity on mobile / low-power GPUs.
export type Tier = "high" | "low";

export function detectTier(): Tier {
  if (typeof window === "undefined") return "low";
  if (window.matchMedia("(max-width: 768px)").matches) return "low";
  if (typeof navigator.hardwareConcurrency === "number" && navigator.hardwareConcurrency <= 4)
    return "low";
  try {
    const probe = document.createElement("canvas");
    if (!probe.getContext("webgl2")) return "low";
  } catch {
    return "low";
  }
  return "high";
}

/** Per-tier scene budgets. */
export const BUDGET = {
  nodes: { high: 180, low: 60 },
  particles: { high: 1200, low: 300 },
} as const;
