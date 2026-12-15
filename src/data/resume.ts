// Resume page content, verbatim from the live site. Edit here; /resume/ renders it.
export const resume = {
  name: "Harsh Kumar",
  tagline:
    "Machine learning engineer. Deep learning, rigorous evaluation, simulation. I build models against real physics and measure exactly where they break.",
  contactLinks: [
    { label: "harshkumarr74@gmail.com", href: "mailto:harshkumarr74@gmail.com" },
    { label: "+91 79880 48320", href: "tel:+917988048320" },
    { label: "github.com/Harsh74-2", href: "https://github.com/Harsh74-2" },
    { label: "linkedin/in/harsh-kumar", href: "https://www.linkedin.com/in/harsh-kumar-aa55453a2/" },
    { label: "India, open to relocation", href: "mailto:harshkumarr74@gmail.com" },
  ],
  statline: "3 model families · 7 OOD presets · 5-6x feedback penalty · N 10-100",
  education: {
    degree: "B.Sc. (Bachelor of Science), Computer Science",
    when: "Graduated December 2026",
    where: "IU International University of Applied Sciences, Germany",
    points: ["Coursework focus: machine learning, algorithms, software engineering, mathematics."],
  },
  thesis: {
    title:
      "Accelerating Spatial Universe Simulations: A Performance Analysis of Neural Network Surrogates vs. Traditional Algorithmic Models in Python",
    where: "IU International University of Applied Sciences, Germany",
    points: [
      "Built per-body, variable-N surrogate pipelines in PyTorch (MLP, LSTM, graph neural networks) for 3D gravitational N-body simulation, trained at body counts N = 10, 25, 50 and 100 on CUDA GPUs.",
      "Validated all three architectures out of distribution on real Solar-System initial conditions from NASA JPL Horizons ephemerides across 7 presets (surviving rollouts plateaued in a 63-73% error band).",
      "Designed the evaluation methodology: held-out test splits, unified metrics across model types, and a rollout-stability benchmark quantifying autoregressive error compounding (5-6x accuracy cost with feedback - a lower bound, since fully diverged rollouts were excluded).",
      "Published all results, animations and dashboards as a public benchmark site: harsh74-2.github.io/N-body-surrogates.",
    ],
    linkLabel: "harsh74-2.github.io/N-body-surrogates",
    linkHref: "https://harsh74-2.github.io/N-body-surrogates/",
  },
  projects: [
    {
      title: "Acknow - client-verified delivery SaaS (live)",
      when: "acknow.dev",
      href: "https://acknow.dev",
      points: [
        "Built and shipped a production SaaS end to end: watermarked delivery previews, one-time HMAC-hashed acknowledgment links, sha256-bound PDF certificates, and client payments on the creator's own connected Stripe or Razorpay account (BYOK), including a rail for off-platform settlements.",
        "Security posture as engineering discipline: Postgres RLS with service-role-only writes, SQL-trigger quotas and retention, per-request CSP nonces with strict-dynamic, fail-closed HMAC webhook verification for three providers; eight adversarial audit rounds reconciled line by line.",
        "Pinned every behavior with 338 tests run in a Docker sandbox.",
      ],
    },
    {
      title: "Acknow - client-verified delivery SaaS (live)",
      when: "acknow.dev",
      href: "https://acknow.dev",
      points: [
        "Built and shipped a production SaaS end to end: watermarked delivery previews, one-time HMAC-hashed acknowledgment links, sha256-bound PDF certificates, and client payments on the creator's own connected Stripe or Razorpay account (BYOK), including a rail for off-platform settlements.",
        "Security posture as engineering discipline: Postgres RLS with service-role-only writes, SQL-trigger quotas and retention, per-request CSP nonces with strict-dynamic, fail-closed HMAC webhook verification for three providers; eight adversarial audit rounds reconciled line by line.",
        "Pinned every behavior with 338 tests run in a Docker sandbox.",
      ],
    },
    {
      title: "agentdrift",
      when: "github.com/Harsh74-2/agentdrift",
      href: "https://github.com/Harsh74-2/agentdrift",
      points: [
        "Built an eval harness measuring how a single bad tool call compounds along an LLM-agent trajectory until the final answer breaks: onset-based per-step error estimation, recovery rates, amplification against the independent-error baseline. Pure stdlib Python; runs against any OpenAI-compatible endpoint.",
        "Measured gpt-oss:120b at 56% task success with 13.4% per-step error and 0% recovery: the model never corrects its first mistake.",
      ],
    },
    {
      title: "VR Web App",
      when: "github.com/Harsh74-2/VR-WEB-APP",
      href: "https://github.com/Harsh74-2/VR-WEB-APP",
      points: [
        "Built a VR tour platform end to end (React + A-Frame + Express + MongoDB) that runs entirely in the browser: 360 panorama viewer with hotspots, plus an AI guide agent backed by a local LLM that answers questions and teleports the camera.",
      ],
    },
  ],
  skills: [
    { group: "ML / DL", items: "PyTorch, graph neural networks, LSTM / RNN, MLP, training pipelines, OOD validation" },
    { group: "Python", items: "NumPy, data pipelines (npz / json), matplotlib, testing" },
    { group: "Engineering", items: "Git, Linux (WSL2), reproducible experiments, code review" },
    { group: "Web", items: "TypeScript, Next.js / React 19, Three.js / WebGL, Supabase / Postgres" },
    { group: "Product / Security", items: "BYOK payments (Stripe + Razorpay), CSP / webhook hardening, audit reconciliation" },
  ],
} as const;
