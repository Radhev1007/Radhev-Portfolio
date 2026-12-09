// The page shown for any address that does not exist.
import type { Metadata } from "next";
import Link from "next/link";
import { Lead, linkClass } from "@/components/Section/Parts";

export const metadata: Metadata = { title: "Page not found" };

/**
 * Shown when a project or post does not exist (a mistyped or old /work/… or /blog/… link), inside the site's header
 * and footer. Set like the Writing page: the label in the rail, one line at headline size, then the ways back.
 */
export default function NotFound() {
  return (
    <main id="main">
      <section className="frame rail gap-y-8 pb-24 pt-page-top">
        <h1 className="label">Page not found</h1>
        <div>
          <p className="max-w-[28ch] headline">This page doesn&apos;t exist, or it has moved.</p>
          <Lead className="mt-3">The link may be mistyped or out of date.</Lead>
          <p className="mt-5 flex flex-wrap gap-x-5 text-ui leading-[1.7]">
            <Link href="/" className={linkClass}>
              Back to the homepage
            </Link>
            <Link href="/#work" className={linkClass}>
              Selected work
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
