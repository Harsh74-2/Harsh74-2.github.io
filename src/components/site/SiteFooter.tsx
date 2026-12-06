import { contact } from "@/data/portfolio";

export function SiteFooter({ variant }: { variant?: "blog" | "resume" }) {
  if (variant === "resume") {
    return (
      <footer className="border-t border-white/10 py-8 text-center text-[13px] text-[color:var(--color-dim)]">
        Harsh Kumar &middot;{" "}
        <a className="textlink" href={`mailto:${contact.email}`}>{contact.email}</a> &middot;{" "}
        <a className="textlink" href={contact.github} target="_blank" rel="noopener noreferrer">GitHub</a> &middot;{" "}
        <a className="textlink" href={contact.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a> &middot;{" "}
        <a className="textlink" href={contact.benchmark} target="_blank" rel="noopener noreferrer">Benchmark</a>
      </footer>
    );
  }
  return (
    <footer className="mx-auto max-w-4xl border-t border-white/10 px-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 text-[13px] text-[color:var(--color-dim)]">
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          <a href="/" className="hover:text-[color:var(--color-ink)]">Portfolio</a>
          <a href={contact.benchmark} target="_blank" rel="noopener noreferrer" className="hover:text-[color:var(--color-ink)]">Benchmark site</a>
          <a href={contact.github} target="_blank" rel="noopener noreferrer" className="hover:text-[color:var(--color-ink)]">GitHub</a>
          <a href={contact.kofi} target="_blank" rel="noopener noreferrer" className="text-[color:var(--color-zap)]">
            Support this work ↗
          </a>
        </div>
        <span className="mono text-[color:var(--color-faint)]">&copy; 2026 Harsh Kumar</span>
      </div>
    </footer>
  );
}
