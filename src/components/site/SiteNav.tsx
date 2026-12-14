// Minimal top nav shared by /resume, /blog, /blog/[slug] (dark, same glass style).
import { contact } from "@/data/portfolio";

export function SiteNav({ active }: { active?: "blog" | "resume" }) {
  return (
    <nav className="press sticky top-0 z-40 px-4 pt-4 print:hidden">
      <div className="press glass mx-auto flex max-w-4xl items-center justify-between rounded-full px-5 py-2.5">
        <a href="/" className="press text-[15px] font-bold tracking-tight">
          <b>harsh</b>.kumar
        </a>
        <div className="press flex items-center gap-4 text-[13px]">
          <a href="/" className="press text-[color:var(--color-dim)] hover:text-[color:var(--color-ink)]">
            Projects
          </a>
          <a
            href="/blog/"
            aria-current={active === "blog" ? "page" : undefined}
            className={`hover:text-[color:var(--color-ink)] ${active === "blog" ? "text-[color:var(--color-zap)]" : "text-[color:var(--color-dim)]"}`}
          >
            Blog
          </a>
          <a
            href="/resume/"
            aria-current={active === "resume" ? "page" : undefined}
            className={`hover:text-[color:var(--color-ink)] ${active === "resume" ? "text-[color:var(--color-zap)]" : "text-[color:var(--color-dim)]"}`}
          >
            Resume
          </a>
          <a
            href={contact.github}
            target="_blank"
            rel="noopener noreferrer"
            className="press text-[color:var(--color-dim)] hover:text-[color:var(--color-ink)]"
          >
            GitHub
          </a>
        </div>
      </div>
    </nav>
  );
}
