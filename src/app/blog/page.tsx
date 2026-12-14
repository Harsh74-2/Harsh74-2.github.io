import type { Metadata } from "next";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { posts } from "@/data/portfolio";

export const metadata: Metadata = {
  title: "Blog - Harsh Kumar",
  description:
    "ML for physical dynamics — rollout stability, OOD validation, honest evaluation. Notes from the N-body surrogates benchmark.",
  alternates: { canonical: "https://harsh74-2.github.io/blog/" },
  openGraph: {
    title: "Harsh Kumar — Blog",
    description: "Rollout stability, OOD validation, honest evaluation for ML on physical dynamics.",
    url: "https://harsh74-2.github.io/blog/",
  },
};

export default function BlogList() {
  return (
    <>
      <SiteNav active="blog" />
      <main className="mx-auto max-w-3xl px-6 pb-16 pt-16">
        <h1 className="text-[clamp(2rem,5vw,3rem)] font-bold tracking-tight">Blog</h1>
        <p className="mono mt-3 text-[color:var(--color-faint)]">
          ML for physical dynamics - rollout stability, OOD validation, honest evaluation.
        </p>
        <div className="mt-10 space-y-10">
          {posts.map((p, i) => (
            <article key={p.slug}>
              <h2 className={i === 0 ? "text-2xl font-bold tracking-tight" : "text-xl font-bold tracking-tight"}>
                <a className="press textlink" href={`/blog/${p.slug}/`}>
                  {p.title}
                </a>
              </h2>
              <p className="mt-2 text-[15px] leading-relaxed text-[color:var(--color-dim)]">{p.blurb}</p>
              <p className="mono mt-2 text-[color:var(--color-faint)]">{p.meta}</p>
            </article>
          ))}
        </div>
      </main>
      <SiteFooter variant="blog" />
    </>
  );
}
