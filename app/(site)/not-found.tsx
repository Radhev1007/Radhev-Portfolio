import type { Metadata } from "next";
import Link from "next/link";
import { Lead, linkClass } from "@/components/Section/Parts";
import { getContent } from "@/lib/cms";

export async function generateMetadata(): Promise<Metadata> {
  const { labels } = await getContent();
  return { title: labels.notFoundLabel };
}

/**
 * Shown when a project or post does not exist (a mistyped or old /work/… or /blog/… link), inside the site's header
 * and footer. Set like the Writing page: the label in the rail, one line at headline size, then the ways back. Its
 * words come from the content (Studio → Website → Labels → Page not found).
 */
export default async function NotFound() {
  const { labels } = await getContent();
  return (
    <main id="main">
      <section className="frame rail gap-y-8 pb-24 pt-page-top">
        <h1 className="label">{labels.notFoundLabel}</h1>
        <div>
          <p className="max-w-[28ch] headline">{labels.notFoundHeadline}</p>
          <Lead className="mt-3">{labels.notFoundLead}</Lead>
          <p className="mt-5 flex flex-wrap gap-x-5 text-ui leading-[1.7]">
            <Link href="/" className={linkClass}>
              {labels.notFoundHome}
            </Link>
            <Link href="/#work" className={linkClass}>
              {labels.notFoundWork}
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
