import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseStudy } from "@/components/CaseStudy/CaseStudy";
import { getContent, getProjectBySlug } from "@/lib/cms";
import { site, workPath } from "@/lib/content";
import { fullNameOf, jsonLdString, workJsonLd } from "@/lib/seo";

type Params = { params: Promise<{ slug: string }> };

/** One page per project, built ahead of time; a project published later in the Studio is built on its first visit. */
export async function generateStaticParams() {
  const { projects } = await getContent();
  return projects.map((p) => ({ slug: p.slug }));
}

/**
 * Each page sets its own title, snippet, canonical and share card. The
 * `openGraph` and `twitter` objects replace the layout's whole, so the
 * site-wide fields they need are repeated here; the share image is the
 * project's cover.
 */
export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const [project, { site: content }] = await Promise.all([getProjectBySlug((await params).slug), getContent()]);
  if (!project) notFound(); // the 404 page then keeps its own title
  const { seoTitle: title, seoDescription: description } = project.story;
  const url = workPath(project);
  const images = project.image
    ? [{ url: project.image, width: 1400, height: 1095, alt: project.imageAlt ?? project.title }]
    : undefined;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "article", url, siteName: fullNameOf(content), locale: "en_IN", title, description, authors: [site.url], images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function WorkPage({ params }: Params) {
  const project = await getProjectBySlug((await params).slug);
  if (!project) notFound();
  const { projects, site: content, labels } = await getContent();
  const next = projects[(projects.indexOf(project) + 1) % projects.length];

  return (
    <>
      {/* structured data for search engines: the page, the work and its creator (lib/seo.ts) */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(workJsonLd(project, content)) }} />
      <CaseStudy project={project} next={next} labels={labels} />
    </>
  );
}
