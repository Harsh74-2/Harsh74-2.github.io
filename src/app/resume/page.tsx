import type { Metadata } from "next";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { resume } from "@/data/resume";

export const metadata: Metadata = {
  title: "Resume - Harsh Kumar",
  description:
    "Machine learning engineer. Deep learning, rigorous evaluation, simulation. BSc CS (IU), N-body neural surrogates thesis, agentdrift eval harness.",
  alternates: { canonical: "https://harsh74-2.github.io/resume.html" },
};

const THESIS_POINTS = resume.thesis.points.map((p, i) =>
  i === resume.thesis.points.length - 1 ? (
    <li key={i}>
      Published all results, animations and dashboards as a public benchmark site:{" "}
      <a className="textlink" href={resume.thesis.linkHref}>
        {resume.thesis.linkLabel}
      </a>
      .
    </li>
  ) : (
    <li key={i}>{p}</li>
  ),
);

export default function Resume() {
  return (
    <>
      <SiteNav active="resume" />
      <main className="mx-auto max-w-3xl px-6 pb-16 pt-16 print:max-w-none print:pt-0" data-resume>
        <header className="staged">
          <h1 className="reveal-mask text-[clamp(2.2rem,5vw,3.2rem)] font-bold tracking-tight">{resume.name}</h1>
          <p className="reveal-mask mt-3 max-w-2xl text-[16px] leading-relaxed text-[color:var(--color-dim)]">{resume.tagline}</p>
          <div className="reveal-mask mt-4 flex flex-wrap gap-x-5 gap-y-1 text-[13px]">
            {resume.contactLinks.map((l) => (
              <a key={l.label} className={l.label.startsWith("India") ? "text-[color:var(--color-faint)]" : "textlink"} href={l.href}>
                {l.label}
              </a>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap gap-3 print:hidden">
            <a href="/resume.pdf" download className="press rounded-full bg-[color:var(--color-ink)] px-5 py-2.5 text-[13px] font-bold text-black">
              Download PDF
            </a>
            <a href="/" className="press glass rounded-full px-5 py-2.5 text-[13px] text-[color:var(--color-dim)]">
              Portfolio
            </a>
          </div>
          <p className="mono mt-5 text-[color:var(--color-zap)]">{resume.statline}</p>
        </header>

        <section className="mt-12">
          <h2 className="text-sm font-bold uppercase tracking-[0.18em] text-[color:var(--color-faint)]">Education</h2>
          <div className="mt-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-[17px] font-bold">{resume.education.degree}</h3>
              <span className="mono text-[color:var(--color-faint)]">{resume.education.when}</span>
            </div>
            <p className="text-[color:var(--color-dim)]">{resume.education.where}</p>
            <ul className="mt-1 list-disc pl-5 text-[14px] text-[color:var(--color-dim)]">
              {resume.education.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="mt-10">
          <h2 className="text-sm font-bold uppercase tracking-[0.18em] text-[color:var(--color-faint)]">Bachelor Thesis</h2>
          <div className="mt-4">
            <h3 className="text-[17px] font-bold leading-snug">{resume.thesis.title}</h3>
            <p className="text-[color:var(--color-dim)]">{resume.thesis.where}</p>
            <ul className="mt-2 space-y-2 pl-5 text-[14px] leading-relaxed text-[color:var(--color-dim)]">{THESIS_POINTS}</ul>
          </div>
        </section>

        <section className="mt-10">
          <h2 className="text-sm font-bold uppercase tracking-[0.18em] text-[color:var(--color-faint)]">Projects</h2>
          <div className="mt-4 space-y-6">
            {resume.projects.map((e) => (
              <div key={e.title}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-[17px] font-bold">
                    <a className="textlink" href={e.href}>{e.title}</a>
                  </h3>
                  <span className="mono text-[color:var(--color-faint)]">{e.when}</span>
                </div>
                <ul className="mt-2 space-y-2 pl-5 text-[14px] leading-relaxed text-[color:var(--color-dim)]">
                  {e.points.map((p, i) => (
                    <li key={i}>{p}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-10">
          <h2 className="text-sm font-bold uppercase tracking-[0.18em] text-[color:var(--color-faint)]">Skills</h2>
          <div className="mt-4 space-y-2 text-[14px]">
            {resume.skills.map((s) => (
              <p key={s.group}>
                <b className="text-[color:var(--color-ink)]">{s.group}</b>
                <span className="text-[color:var(--color-dim)]"> — {s.items}</span>
              </p>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter variant="resume" />
    </>
  );
}
