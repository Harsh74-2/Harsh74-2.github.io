import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { posts, contact } from "@/data/portfolio";
import { POST_BODY } from "@/content/posts";

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = posts.find((p) => p.slug === slug);
  if (!post) return { title: "Not found" };
  const url = `https://harsh74-2.github.io/blog/${post.slug}/`;
  return {
    title: `${post.title} - Harsh Kumar`,
    description: post.blurb,
    alternates: { canonical: url },
    openGraph: { title: post.title, description: post.blurb, url, type: "article" },
  };
}

export default async function Post({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = posts.find((p) => p.slug === slug);
  if (!post || !(slug in POST_BODY)) notFound();

  return (
    <>
      <SiteNav active="blog" />
      <main className="mx-auto max-w-3xl px-6 pb-16 pt-16">
        <div className="prose-post">{POST_BODY[slug]}</div>
        <div className="mt-14 flex flex-wrap justify-between gap-4 border-t border-white/10 pt-6 text-[14px]">
          <Link className="textlink" href="/blog/">
            &larr; All posts
          </Link>
          <a className="textlink" href={contact.kofi} target="_blank" rel="noopener noreferrer">
            Support this work on Ko-fi ↗
          </a>
        </div>
      </main>
      <SiteFooter variant="blog" />
    </>
  );
}
