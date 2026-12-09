import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { PostBody } from "@/components/Blog/PostBody";
import { BackLink } from "@/components/Section/BackLink";
import { Lead } from "@/components/Section/Parts";
import { getPost, getPosts, postImage } from "@/lib/cms";
import { site } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { fullName } from "@/lib/seo";

type Params = { params: Promise<{ slug: string }> };

/** Posts are built ahead of time; one published later is built on its first visit. */
export async function generateStaticParams() {
  return (await getPosts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) notFound(); // the 404 page then keeps its own title
  const url = `/blog/${post.slug}`;
  const cover = postImage(post.cover);
  const images = cover ? [{ url: cover, alt: post.cover?.alt || post.title }] : undefined;
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      siteName: fullName,
      title: post.title,
      description: post.excerpt,
      publishedTime: post.publishedAt,
      authors: [site.url],
      images,
    },
    twitter: { card: "summary_large_image", title: post.title, description: post.excerpt, images },
  };
}

export default async function PostPage({ params }: Params) {
  const post = await getPost((await params).slug);
  if (!post) notFound();
  const cover = postImage(post.cover);

  return (
    <main id="main">
      <article className="frame rail gap-y-8 pb-24 pt-page-top">
        <BackLink href="/blog">Writing</BackLink>
        <div>
          <p className="label">
            {post.kind} · <time dateTime={post.publishedAt}>{formatDate(post.publishedAt, "long")}</time>
          </p>
          <h1 className="mt-3 max-w-[26ch] headline">{post.title}</h1>
          {post.excerpt && <Lead className="mt-3">{post.excerpt}</Lead>}
          {cover && (
            <figure className="relative mt-10 aspect-[16/10] overflow-hidden rounded-card bg-ink-2">
              <Image
                src={cover}
                alt={post.cover?.alt || ""}
                fill
                preload
                sizes="(min-width: 1024px) 70vw, 100vw"
                className="object-cover"
              />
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
