"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { scrollState } from "@/lib/scrollState";
import { identity, skills, projects, tickerFacts, contact } from "@/data/portfolio";

const SceneCanvas = dynamic(() => import("@/components/three/SceneCanvas"), { ssr: false });

const ZONES = [
  { id: "overview", label: "Overview" },
  { id: "capabilities", label: "Capabilities" },
  { id: "projects", label: "Projects" },
  { id: "contact", label: "Contact" },
];
const ZONE_NAMES = ["OVERVIEW", "CAPABILITIES", "PROJECTS", "CONTACT"];

const EXT = "noopener noreferrer";

function Label({ children }: { children: ReactNode }) {
  return <p className="mono mb-4 text-[color:var(--color-zap)]">{children}</p>;
}

function Fact({ children }: { children: ReactNode }) {
  return <span className="mono text-[color:var(--color-dim)]">{children}</span>;
}

export default function Home() {
  const wrap = useRef<HTMLDivElement>(null);
  const railFill = useRef<HTMLDivElement>(null);
  const railLabel = useRef<HTMLParagraphElement>(null);
  const zoneIdx = useRef(0);
  const [zone, setZone] = useState(0);
  const [ready, setReady] = useState(false); // intro overlay fade-out

  useEffect(() => {
    const reducedMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    scrollState.reduced = reducedMq.matches;

    const measure = () => {
      const scrollable = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      const frac = (id: string) => (document.getElementById(id)?.offsetTop ?? 0) / scrollable;
      scrollState.zones.caps = Math.max(0.05, frac("capabilities"));
      scrollState.zones.projects = Math.max(scrollState.zones.caps + 0.02, frac("projects"));
      scrollState.zones.contact = Math.min(
        0.98,
        Math.max(scrollState.zones.projects + 0.02, frac("contact")),
      );
    };

    const zoneName = (t: number): string => {
      const { caps, projects: proj, contact: cont } = scrollState.zones;
      if (t < caps) return "01 / " + ZONE_NAMES[0];
      if (t < proj) return "02 / " + ZONE_NAMES[1];
      if (t < cont) return "03 / " + ZONE_NAMES[2];
      return "04 / " + ZONE_NAMES[3];
    };

    const onScroll = () => {
      const scrollable = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      scrollState.t = Math.min(1, Math.max(0, window.scrollY / scrollable));
      if (railFill.current) railFill.current.style.transform = `scaleY(${scrollState.t})`;
      if (railLabel.current) railLabel.current.textContent = zoneName(scrollState.t);
      const next = [0, scrollState.zones.caps, scrollState.zones.projects, scrollState.zones.contact].reduce(
        (acc, s, i) => (scrollState.t >= s - 0.001 ? i : acc),
        0,
      );
      if (next !== zoneIdx.current) {
        zoneIdx.current = next;
        setZone(next);
      }
    };
    const onMouseMove = (e: MouseEvent) => {
      scrollState.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      scrollState.mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const onResize = () => measure();

    measure();
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    const timer = window.setTimeout(() => setReady(true), 700);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("mousemove", onMouseMove);
      window.clearTimeout(timer);
      document.body.style.cursor = "auto";
    };
  }, []);

  const jump = (id: string) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: scrollState.reduced ? "auto" : "smooth",
      block: "start",
    });
  };

  const heroWords = identity.heroTitle.split(" ");

  return (
    <div ref={wrap} className="relative">
      <SceneCanvas eventSource={wrap} eventPrefix="client" />

      {/* intro overlay — authored reveal; nothing loads late (scene is fully procedural) */}
      <div
        aria-hidden
        className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[var(--color-void)] transition-opacity duration-700 ${
          ready ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
      >
        <p className="font-bold text-2xl tracking-tight">
          <b>harsh</b>.kumar
        </p>
        <p className="mono mt-3 text-[color:var(--color-faint)]">initializing field…</p>
      </div>

      {/* HUD navbar */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-40 px-4 pt-4 md:px-8">
        <nav className="glass pointer-events-auto mx-auto flex max-w-5xl items-center justify-between rounded-full px-5 py-2.5">
          <a href="/" className="text-[15px] font-bold tracking-tight">
            <b>harsh</b>.kumar
          </a>
          <div className="hidden items-center gap-1 md:flex">
            {ZONES.map((z, i) => (
              <button
                key={z.id}
                onClick={() => jump(z.id)}
                aria-current={zone === i ? "true" : undefined}
                className={`rounded-full px-3 py-1.5 text-[13px] transition-colors ${
                  zone === i
                    ? "bg-[color:var(--color-zap)]/10 text-[color:var(--color-zap)]"
                    : "text-[color:var(--color-dim)] hover:text-[color:var(--color-ink)]"
                }`}
              >
                {z.label}
              </button>
            ))}
            <span className="mx-1 h-4 w-px bg-white/15" />
            <a className="px-3 py-1.5 text-[13px] text-[color:var(--color-dim)] hover:text-[color:var(--color-ink)]" href="/blog/">
              Blog
            </a>
            <a className="px-3 py-1.5 text-[13px] text-[color:var(--color-dim)] hover:text-[color:var(--color-ink)]" href="/resume/">
              Resume
            </a>
          </div>
          <a
            href={contact.github}
            target="_blank"
            rel={EXT}
            className="text-[13px] text-[color:var(--color-dim)] hover:text-[color:var(--color-ink)]"
          >
            GitHub ↗
          </a>
        </nav>
      </header>

      {/* scroll progress rail (desktop) */}
      <div className="pointer-events-none fixed right-6 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-2 md:flex">
        <p ref={railLabel} className="mono text-[color:var(--color-faint)]">
          {ZONE_NAMES[0]}
        </p>
        <div className="h-32 w-px bg-white/15">
          <div ref={railFill} className="h-full w-full origin-top bg-[color:var(--color-zap)]" style={{ transform: "scaleY(0)" }} />
        </div>
      </div>

      {/* zone nav → bottom pill (mobile) */}
      <nav className="glass fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 gap-1 rounded-full px-2 py-1.5 md:hidden">
        {ZONES.map((z, i) => (
          <button
            key={z.id}
            onClick={() => jump(z.id)}
            aria-current={zone === i ? "true" : undefined}
            className={`rounded-full px-3 py-1.5 text-[12px] ${zone === i ? "bg-[color:var(--color-zap)]/10 font-bold text-[color:var(--color-zap)]" : "text-[color:var(--color-dim)]"}`}
          >
            {z.label}
          </button>
        ))}
      </nav>

      <main className="relative z-10">
        {/* ── Zone 1: Overview / Hero ── */}
        <section id="overview" className="flex min-h-screen flex-col justify-center px-6 md:px-24">
          <p className="mono mb-5 text-[color:var(--color-faint)]">{identity.role}</p>
          <h1 className="max-w-4xl text-[clamp(2.6rem,7vw,5.5rem)] font-bold leading-[1.03] tracking-tight">
            {heroWords.map((w) => (
              <span key={w} className={w.includes("gravity") ? "text-[color:var(--color-zap)]" : undefined}>
                {w}{" "}
              </span>
            ))}
          </h1>
          <p className="mt-6 max-w-xl text-lg text-[color:var(--color-dim)]">{identity.heroLead}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              onClick={() => jump("projects")}
              className="rounded-full bg-[color:var(--color-ink)] px-6 py-3 text-[15px] font-bold text-black transition-transform hover:scale-[1.03]"
            >
              See projects
            </button>
            <a
              href={contact.benchmark}
              target="_blank"
              rel={EXT}
              className="glass rounded-full px-6 py-3 text-[15px] text-[color:var(--color-dim)] transition-colors hover:text-[color:var(--color-ink)]"
            >
              Benchmark results ↗
            </a>
          </div>
          <p className="mono mt-16 text-[color:var(--color-faint)]">scroll ↓</p>
        </section>

        {/* ── Zone 2: Capabilities / architecture ── */}
        <section id="capabilities" className="min-h-screen px-6 py-32 md:px-24">
          <Label>02 / CAPABILITIES</Label>
          <div className="max-w-2xl space-y-4 text-[17px] leading-relaxed text-[color:var(--color-dim)]">
            {identity.about.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap gap-2">
            <span className="glass rounded-full px-4 py-1.5 mono text-[color:var(--color-pulse)]">LSTM</span>
            <span className="glass rounded-full px-4 py-1.5 mono text-[color:var(--color-ink)]">MLP</span>
            <span className="glass rounded-full px-4 py-1.5 mono text-[color:var(--color-zap)]">GNN · flagship</span>
          </div>
          <div className="mt-12 grid max-w-3xl grid-cols-2 gap-x-10 gap-y-5 md:grid-cols-2">
            {skills.map((g) => (
              <div key={g.group}>
                <p className="mono mb-2 text-[color:var(--color-ink)]">{g.group}</p>
                <div className="flex flex-wrap gap-1.5">
                  {g.items.map((s) => (
                    <span key={s} className="rounded-md border border-white/10 px-2 py-0.5 text-[12px] text-[color:var(--color-dim)]">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-14 flex max-w-3xl flex-wrap gap-x-8 gap-y-2 border-y border-white/10 py-4">
            {tickerFacts.map((f, i) => (
              <Fact key={i}>{f}</Fact>
            ))}
          </div>
        </section>

        {/* ── Zone 3: Projects (3 cards, 1 screen each) ── */}
        <div id="projects">
          <section className="flex min-h-[45vh] items-end px-6 pb-10 md:px-24">
            <div>
              <Label>03 / PROJECTS</Label>
              <h2 className="text-[clamp(1.9rem,4vw,3rem)] font-bold tracking-tight">Selected work</h2>
              <p className="mt-3 max-w-xl text-[color:var(--color-dim)]">
                Three open projects. Every number on the benchmark pages comes from a held-out test split, read straight from the result files.
              </p>
            </div>
          </section>
          {projects.map((p, i) => (
            <section key={p.title} className="flex min-h-screen items-center px-6 md:px-24">
              <article data-stop3d className="glass w-full max-w-4xl rounded-3xl p-6 md:p-10">
                <div className="grid items-start gap-8 md:grid-cols-[1.1fr_1fr]">
                  <figure className="overflow-hidden rounded-2xl border border-white/10" style={{ order: i % 2 === 0 ? 0 : 1 }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.media} alt={p.mediaAlt} width={800} height={600} className="block w-full" />
                  </figure>
                  <div>
                    <div className="mb-3 flex flex-wrap items-baseline gap-3">
                      <span className="mono text-[color:var(--color-faint)]">0{i + 1}</span>
                      <h3 className="text-2xl font-bold tracking-tight">{p.title}</h3>
                    </div>
                    <div className="mb-4 flex flex-wrap gap-1.5">
                      {p.facts.map((f) => (
                        <span key={f} className="rounded-md border border-white/10 px-2 py-0.5 text-[12px] text-[color:var(--color-dim)]">
                          {f}
                        </span>
                      ))}
                    </div>
                    <p className="mb-6 text-[15px] leading-relaxed text-[color:var(--color-dim)]">{p.blurb}</p>
                    <div className="flex flex-wrap gap-4">
                      <a href={p.href} target="_blank" rel={EXT} className="textlink text-[15px]">
                        {p.linkLabel} ↗
                      </a>
                      {p.liveHref && (
                        <a href={p.liveHref} target="_blank" rel={EXT} className="textlink text-[15px]">
                          Live benchmark ↗
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            </section>
          ))}
        </div>

        {/* ── Zone 4: Contact / gravity core ── */}
        <section id="contact" className="flex min-h-[110vh] flex-col items-center justify-center px-6 pb-20 text-center">
          <Label>04 / CONTACT</Label>
          <h2 className="max-w-2xl text-[clamp(2rem,5vw,3.6rem)] font-bold tracking-tight">
            Every model obeys gravity. <span className="text-[color:var(--color-core)]">Say hello.</span>
          </h2>
          <div data-stop3d className="glass mt-10 flex max-w-xl flex-col items-center gap-6 rounded-3xl px-10 py-10">
            <a
              href={`mailto:${contact.email}`}
              className="rounded-full bg-[color:var(--color-core)] px-7 py-3 text-[15px] font-bold text-black transition-transform hover:scale-[1.03]"
            >
              {contact.email}
            </a>
            <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-[15px]">
              <a className="textlink" href={contact.github} target="_blank" rel={EXT}>GitHub</a>
              <a className="textlink" href={contact.linkedin} target="_blank" rel={EXT}>LinkedIn</a>
              <a className="textlink" href={contact.kofi} target="_blank" rel={EXT}>Ko-fi</a>
              <a className="textlink" href={contact.resumePdf}>Resume PDF</a>
              <a className="textlink" href={contact.benchmark} target="_blank" rel={EXT}>Benchmark</a>
              <a className="textlink" href="/blog/">Blog</a>
            </div>
          </div>
        </section>

        <footer className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 border-t border-white/10 px-6 py-10 md:px-24">
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-[color:var(--color-dim)]">
            <a href={contact.benchmark} target="_blank" rel={EXT}>Benchmark site</a>
            <a href="/blog/">Blog</a>
            <a href="/resume/">Resume</a>
            <a href={contact.github} target="_blank" rel={EXT}>GitHub</a>
          </div>
          <span className="mono text-[color:var(--color-faint)]">Harsh Kumar &copy; 2026</span>
        </footer>
      </main>
    </div>
  );
}
