import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Lead } from "@/components/Section/Parts";
import { getPosts, postImage } from "@/lib/cms";
import { formatDate } from "@/lib/format";
import { fullName } from "@/lib/seo";

/** Kept out of search results while nothing is published, so an empty page is never what someone finds. */
export async function generateMetadata(): Promise<Metadata> {
  const posts = await getPosts();
  return {
    title: "Writing",
    description: `Articles and case studies by ${fullName} on UX, product design and design systems.`,
    alternates: { canonical: "/blog" },
    ...(posts.length === 0 ? { robots: { index: false, follow: true } } : {}),
  };
}

/** Every published post and case study, newest first, in the homepage's rail-and-column layout. */
export default async function BlogPage() {
  const posts = await getPosts();
  return (
    <main id="main">
      <section className="frame rail gap-y-8 pb-24 pt-page-top">
        <h1 className="label">Writing</h1>
        <div>
          <p className="max-w-[28ch] headline">
            Notes on design, process and the work behind the work.
          </p>
          {posts.length === 0 ? (
            <Lead className="mt-12">Nothing published yet. Check back soon.</Lead>
          ) : (
            <ul className="mt-14 border-b border-line text-ui leading-[1.7]">
              {posts.map((p) => {
                const cover = postImage(p.cover, 640);
                return (
                  <li key={p.slug} className="border-t border-line">
                    <Link
                      href={`/blog/${p.slug}`}
                      className="group grid grid-cols-1 gap-x-5 gap-y-3 py-7 sm:grid-cols-[minmax(0,1fr)_200px]"
                    >
                      <div>
                        <p className="text-mute">
                          {p.kind} · <time dateTime={p.publishedAt}>{formatDate(p.publishedAt)}</time>
                        </p>
                        <h2 className="mt-1 text-bone underline decoration-transparent underline-offset-4 transition-colors duration-300 group-hover:decoration-line-strong">
                          {p.title}
                        </h2>
                        {p.excerpt && <p className="mt-2 max-w-[60ch] text-soft">{p.excerpt}</p>}
                      </div>
                      {cover && (
                        <div className="relative aspect-[4/3] overflow-hidden rounded-card bg-ink-2">
                          <Image src={cover} alt={p.cover?.alt || ""} fill sizes="200px" className="object-cover" />
                        </div>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
    </main>
  );
}
