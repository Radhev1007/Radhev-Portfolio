import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getPosts, postImage } from "@/lib/cms";
import { fullName } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Writing",
  description: `Articles and case studies by ${fullName} on UX, product design and design systems.`,
  alternates: { canonical: "/blog" },
};

const date = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

/** Every published post and case study, newest first, in the homepage's rail-and-column layout. */
export default async function BlogPage() {
  const posts = await getPosts();
  return (
    <main id="main">
      <section className="gutter mx-auto grid max-w-[1920px] grid-cols-1 gap-x-5 gap-y-8 pb-24 pt-[calc(67px+clamp(64px,12svh,120px))] lg:grid-cols-[28.5%_1fr]">
        <h1 className="label">Writing</h1>
        <div>
          <p className="max-w-[28ch] text-[length:var(--text-h1)] leading-[1.1] tracking-[-0.033em] text-bone">
            Notes on design, process and the work behind the work.
          </p>
          {posts.length === 0 ? (
            <p className="mt-12 text-[length:var(--text-ui)] leading-[1.7] text-mute">Nothing published yet. Check back soon.</p>
          ) : (
            <ul className="mt-14 border-b border-line text-[length:var(--text-ui)] leading-[1.7]">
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
                          {p.kind} · <time dateTime={p.publishedAt}>{date(p.publishedAt)}</time>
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
