// ─── Single source of truth for everything on the portfolio.
// ─── Edit this file (and src/content/posts.tsx for blog bodies) — no 3D code needed.

export const identity = {
  name: "Harsh Kumar",
  brand: "harsh.kumar",
  role: "Machine Learning Engineer — evaluation-first",
  heroTitle: "Machine learning that obeys gravity.",
  heroLead:
    "I train neural networks against real orbital physics and publish exactly where they break.",
  about: [
    "I study computer science at IU International University of Applied Sciences, where my bachelor thesis compared neural surrogates against a leapfrog gravitational integrator. The part I care most about is honest evaluation: held-out test splits, out-of-distribution checks on real ephemeris data, and knowing when a model compounds its own errors.",
    "Currently building agent-evaluation tooling and sharpening the same evaluation discipline on smaller research questions.",
    "I also ship products: Acknow (acknow.dev), a client-verified delivery SaaS with a payments-company security posture, built solo and launched in 2026.",
  ],
} as const;

export const skills = [
  { group: "ML / DL", items: ["Python", "PyTorch", "Graph Neural Networks", "LSTM / RNN", "MLP", "Training pipelines", "OOD validation"] },
  { group: "Python", items: ["NumPy", "Data pipelines (npz / json)", "matplotlib", "Testing"] },
  { group: "Engineering", items: ["Git", "Linux / WSL2", "Reproducible experiments", "Code review"] },
  { group: "Web", items: ["JavaScript", "TypeScript", "Next.js / React 19", "Three.js / WebGL"] },
  { group: "Product / Security", items: ["Supabase / Postgres RLS", "Stripe + Razorpay BYOK", "CSP / webhook hardening", "Audit reconciliation"] },
] as const;

export interface Project {
  title: string;
  facts: readonly string[];
  blurb: string;
  linkLabel: string;
  href: string;
  liveHref?: string;
  /** Optional second link slot (e.g. deployed eval report). Renders as "Live report ↗". */
  reportHref?: string;
  /** Optional looping muted preview video under /assets; falls back to `media` as poster frame. */
  video?: string | null;
  media: string; // /assets path
  mediaAlt: string;
  accent: "cyan" | "violet" | "amber"; // rim + card accent
}

export const projects: Project[] = [
    {
      title: "Acknow - client-verified delivery SaaS (live)",
      facts: ["Next.js 16", "TypeScript", "Supabase / Postgres RLS", "BYOK Stripe + Razorpay", "338 tests"],
      blurb:
        "Built and shipped a live SaaS (acknow.dev): creators send deliverables as watermarked preview links, clients confirm with one click, and a PDF certificate binds the original file's sha256 hash to the acknowledgment. Payments run on the creator's own connected Stripe or Razorpay account (BYOK - no funds touch the platform), with a manual rail for off-platform settlements. Security posture: Postgres RLS with service-role-only writes, per-request CSP nonces under strict-dynamic, HMAC one-time delivery links, fail-closed webhook verification for three providers, and eight adversarial audit rounds reconciled line by line. 338 tests, gated in a Docker sandbox.",
      linkLabel: "Live product",
      href: "https://acknow.dev",
      liveHref: "https://acknow.dev",
      media: "/assets/acknow_home.png",
      mediaAlt: "Acknow landing page: hero, proof strip and pricing for the client-verified delivery SaaS",
      accent: "cyan",
    },
  {
    title: "N-body ML Surrogates",
    facts: ["PyTorch", "GNN", "LSTM", "MLP", "NASA JPL Horizons"],
    blurb:
      "Bachelor thesis work. Built per-body MLP, LSTM and GNN surrogates in PyTorch for gravitational N-body dynamics at body counts 10–100, then validated them out of distribution on 7 real Solar-System presets from NASA JPL Horizons ephemerides. Measured result: autoregressive feedback costs 5–6× in accuracy — a lower bound, since diverged rollouts were excluded.",
    linkLabel: "Source and benchmark site",
    href: "https://github.com/Harsh74-2/N-body-surrogates",
    liveHref: "https://harsh74-2.github.io/N-body-surrogates/",
    media: "/assets/n100_dashboard.png",
    mediaAlt: "Evaluation dashboard for the GNN surrogate on the N=100 stable solar-system preset",
    accent: "cyan",
  },
  {
    title: "agentdrift",
    facts: ["Python", "Evaluation", "LLM agents", "Zero dependencies"],
    blurb:
      "Built an eval harness measuring how a single bad tool call compounds along an LLM-agent trajectory until the final answer breaks — onset-based per-step error estimation, recovery rates, amplification against the independent-error baseline. Measured on gpt-oss:120b: 56% task success at 13.4% per-step error with 0% recovery — the model never corrects its first mistake. Pure stdlib Python; runs against any OpenAI-compatible model.",
    linkLabel: "Source",
    href: "https://github.com/Harsh74-2/agentdrift",
    media: "/assets/agentdrift_report.png",
    mediaAlt: "agentdrift report: drift curve for gpt-oss:120b, 56% success at 13.4% per-step error, 0% recovery",
    accent: "violet",
    reportHref: "/agentdrift-report/",
    video: null,
  },
  {
    title: "VR Web App",
    facts: ["React", "A-Frame", "Express", "MongoDB", "AI guide agent"],
    blurb:
      "Built end to end and deployed in the browser (React, A-Frame, Express, MongoDB — no native install): a 360-panorama VR tour platform with hotspots, plus an AI guide agent backed by a local LLM that answers questions about the tour and teleports the camera on request.",
    linkLabel: "Source",
    href: "https://github.com/Harsh74-2/VR-WEB-APP",
    media: "/assets/vr_scene.png",
    mediaAlt: "360 panorama view of the VR tour app with green hotspot spheres and the AI guide chat panel",
    accent: "amber",
    video: null,
  },
] as const;

// verified benchmark facts (uniform value/label hierarchy); replaces the old
// "1149 links crawled green" internal-QA fact with a capability metric
export const tickerFacts: { value: string; label: string }[] = [
  { value: "3", label: "model families under identical training budgets" },
  { value: "5-6×", label: "accuracy cost with autoregressive feedback" },
  { value: "7", label: "Solar-System presets from NASA JPL Horizons" },
  { value: "N = 10..100", label: "per-body variable-N surrogates" },
  { value: "0%", label: "task recovery on gpt-oss:120b agent chains" },
  { value: "0", label: "external dependencies · agentdrift runs on stdlib Python" },
];

export const availability =
  "Open to remote ML / AI Engineering roles & freelance eval tooling";

export const contact = {
  email: "harshkumarr74@gmail.com",
  github: "https://github.com/Harsh74-2",
  linkedin: "https://www.linkedin.com/in/harsh-kumar-aa55453a2/",
  benchmark: "https://harsh74-2.github.io/N-body-surrogates/",
  kofi: "https://ko-fi.com/harsh40194",
  resumePdf: "/resume.pdf",
} as const;

export interface PostMeta {
  slug: string;
  title: string;
  meta: string;
  blurb: string;
}

export const posts: PostMeta[] = [
  {
    slug: "acknow-launch",
    title: "Launching Acknow: proof of delivery, without holding anyone's money",
    meta: "2026-12-15 · launch post, product, security posture",
    blurb:
      "Acknow (acknow.dev) turns 'did you even send it?' into a checkable certificate: watermarked preview links, one-click client acknowledgment, and a PDF that binds the sha256 of the original file to the delivery - on a strict no-custody payment model.",
  },
  {
    slug: "gpu-walkthrough",
    title: "Train a neural N-body surrogate in an afternoon",
    meta: "2026-11-02 · hands-on walkthrough",
    blurb:
      "Build a per-body MLP surrogate in PyTorch: simulate, window, train, and evaluate honestly with sliding-window rollout — plus when renting a GPU actually pays off.",
  },
  {
    slug: "compounding-cost",
    title: "×5 in the dark: what autoregressive rollout actually costs",
    meta: "2026-11-02 · compounding error, N-body surrogates",
    blurb:
      "No architecture won long-horizon rollout on my benchmark - every surviving model landed in the same 63–73% error band. The interesting number is the one nobody reports: feedback costs roughly 5–6× accuracy, and that’s a lower bound.",
  },
  {
    slug: "ood-checklist",
    title: "Validate a dynamics surrogate out of distribution",
    meta: "2026-11-02 · OOD validation, evaluation checklist",
    blurb:
      "A checklist distilled from validating MLP/LSTM/GNN surrogates against real NASA JPL Horizons Solar-System data. Six ways a model looks great in-distribution and fails when pointed at the real sky - and how to catch each one.",
  },
];
