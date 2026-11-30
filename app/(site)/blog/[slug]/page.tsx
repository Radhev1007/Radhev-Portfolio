import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Arrow } from "@/components/Animations/Button";
import { PostBody } from "@/components/Blog/PostBody";
import { getPost, getPosts, postImage } from "@/lib/cms";
import { site } from "@/lib/content";
import { fullName } from "@/lib/seo";

type Params = { params: Promise<{ slug: string }> };

/** Posts are built ahead of time; one published later is built on its first visit. */
export async function generateStaticParams() {
  return (await getPosts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) return {};
  const url = `/blog/${post.slug}`;
  const cover = postImage(post.cover, 1200);
  const images = cover ? [{ url: cover, alt: post.cover?.alt || post.title }] : undefined;
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: url },
    openGraph: { type: "article", url, siteName: fullName, title: post.title, description: post.excerpt, publishedTime: post.publishedAt, authors: [site.url], images },
    twitter: { card: "summary_large_image", title: post.title, description: post.excerpt, images },
  };
}

export default async function PostPage({ params }: Params) {
  const post = await getPost((await params).slug);
  if (!post) notFound();
  const cover = postImage(post.cover, 2000);
  const date = new Date(post.publishedAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

  return (
    <main id="main">
      <article className="gutter mx-auto grid max-w-[1920px] grid-cols-1 gap-x-5 gap-y-8 pb-24 pt-[calc(67px+clamp(64px,12svh,120px))] lg:grid-cols-[28.5%_1fr]">
        <Link
          href="/blog"
          className="label inline-flex items-center gap-2 self-start transition-colors duration-300 hover:text-bone focus-visible:text-bone"
        >
          <Arrow className="size-3 rotate-180" /> Writing
        </Link>
        <div>
          <p className="label">
            {post.kind} · <time dateTime={post.publishedAt}>{date}</time>
          </p>
          <h1 className="mt-3 max-w-[26ch] text-[length:var(--text-h1)] leading-[1.1] tracking-[-0.033em] text-bone">{post.title}</h1>
          {post.excerpt && <p className="mt-3 max-w-[56ch] text-[length:var(--text-ui)] leading-[1.7] text-mute">{post.excerpt}</p>}
          {cover && (
            <figure className="relative mt-10 aspect-[16/10] overflow-hidden rounded-card bg-ink-2">
              <Image src={cover} alt={post.cover?.alt || ""} fill preload sizes="(min-width: 1024px) 70vw, 100vw" className="object-cover" />
            </figure>
          )}
          <div className="mt-12 max-w-[68ch]">
            <PostBody value={post.body ?? []} />
          </div>
        </div>
      </article>
    </main>
  );
}
