import Image from "next/image";
import Link from "next/link";
import { Arrow } from "@/components/Animations/Arrow";
import { BackLink } from "@/components/Section/BackLink";
import { Lead, linkClass } from "@/components/Section/Parts";
import { Chip, Ext, Section } from "@/components/Section/Section";
import { workPath, type Labels, type Project } from "@/lib/content";

/** The page's fixed words come from the content (Studio → Website → Labels → Project pages). */
type Props = { project: Project; next: Project; labels: Labels };

/**
 * A project's own page, set in the homepage's system: a grey label in the left rail and the content in the
 * wide column, hairlines between sections, no cards. It carries the title and what the work is, the cover, the
 * overview, what each screen covers, the design decisions visible in them, a line on what the page does and
 * does not claim, the way on to the full set of screens on Behance, and the next project.
 *
 * A server component with no entrance animation, so the heading, the copy and the cover are in the HTML and
 * painted at once: the page exists to be read by people arriving from search, and by search itself.
 *
 * A project written in the Studio may leave parts empty; an empty fact, section or Behance link is left out rather
 * than shown as a heading with nothing under it.
 */
export function CaseStudy({ project, next, labels }: Props) {
  const { story } = project;
  const facts = (
    [
      [labels.caseRole, project.role],
      [labels.casePublished, story.published],
      [labels.caseDiscipline, project.categories.join(", ")],
      [labels.caseTools, story.tools.join(", ")],
    ] as [string, string][]
  ).filter(([, v]) => v);

  return (
    <main id="main">
      <article>
        <header className="frame pb-12 pt-page-top">
          <div className="rail gap-y-5">
            <BackLink href="/#work">{labels.caseBack}</BackLink>
            <div>
              <p className="label flex items-center gap-2">
                {`${labels.caseProject} ${project.number}`}
                {project.status && <Chip>{project.status}</Chip>}
              </p>
              <h1 className="mt-3 max-w-[26ch] headline">
                {project.title}
              </h1>
              <Lead className="mt-3">{project.description}</Lead>
            </div>
          </div>
        </header>

        <div className="frame rail gap-y-8 pb-10 lg:items-end">
          <div className="order-2 text-ui leading-[1.7] lg:order-1">
            <dl className="flex flex-col gap-3">
              {facts.map(([k, v]) => (
                <div key={k}>
                  <dt className="text-mute">{k}</dt>
                  <dd className="text-bone">{v}</dd>
                </div>
              ))}
            </dl>
            {project.href && (
              <p className="mt-5">
                <a href={project.href} target="_blank" rel="noreferrer" className={linkClass}>
                  {labels.caseAllScreens}
                  <Ext />
                </a>
              </p>
            )}
          </div>
          {project.image && (
            <figure className="relative order-1 aspect-[808/632] overflow-hidden rounded-card bg-ink-2 lg:order-2">
              <Image
                src={project.image}
                alt={project.imageAlt ?? `${project.title} cover`}
                fill
                quality={90}
                preload
                fetchPriority="high"
                sizes="(min-width: 1024px) 70vw, 100vw"
                className="object-cover"
              />
            </figure>
          )}
        </div>

        {story.overview.length > 0 && (
          <Section id="overview" title={labels.caseOverview}>
            <div className="flex max-w-[640px] flex-col gap-4 text-ui leading-[1.7]">
              {story.overview.map((para, i) => (
                <p key={i} className={i === 0 ? "text-bone" : "text-soft"}>
                  {para}
                </p>
              ))}
            </div>
          </Section>
        )}

        {project.contribution.length > 0 && (
          <Section id="contribution" title={labels.caseContribution}>
            <ul className="max-w-[640px] list-disc pl-5 text-ui leading-[1.7] text-soft marker:text-mute">
              {project.contribution.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </Section>
        )}

        {story.screens.length > 0 && (
          <Section id="screens" title={labels.caseScreens}>
            <dl className="text-ui leading-[1.7]">
              {story.screens.map((sc) => (
                <div
                  key={sc.title}
                  className="grid grid-cols-1 gap-x-5 border-t border-line py-5 first:border-t-0 first:pt-0 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]"
                >
                  <dt className="text-bone">{sc.title}</dt>
                  <dd className="text-soft">{sc.body}</dd>
                </div>
              ))}
            </dl>
          </Section>
        )}

        {(story.decisions.length > 0 || story.scope) && (
          <Section id="decisions" title={labels.caseDecisions}>
            {story.decisions.length > 0 && (
              <ol className="flex max-w-[640px] list-none flex-col gap-3 text-ui leading-[1.7] text-soft">
                {story.decisions.map((d, i) => (
                  <li key={d} className="flex gap-4">
                    <span aria-hidden className="w-5 shrink-0 text-mute tabular-nums">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span>{d}</span>
                  </li>
                ))}
              </ol>
            )}
            {story.scope && (
              <p className="mt-8 max-w-[640px] border-t border-line pt-5 text-ui leading-[1.7] text-mute">{story.scope}</p>
            )}
          </Section>
        )}

        {project.href && (
          <Section id="behance" title={labels.caseBehanceTitle}>
            <p className="max-w-[26ch] headline">{labels.caseBehanceHeadline}</p>
            <Lead className="mt-3">
              {labels.caseBehanceLead.replace("{title}", project.title)}
            </Lead>
            <p className="mt-5 text-ui leading-[1.7]">
              <a href={project.href} target="_blank" rel="noreferrer" className={linkClass}>
                {labels.caseBehanceLink}
                <Ext />
              </a>
            </p>
          </Section>
        )}
      </article>

      <nav aria-label={labels.caseNext}>
        <Section id="next" title={`${labels.caseNext} · ${next.number}`}>
          <Link href={workPath(next)} className="group flex items-center justify-between gap-6">
            <span className="max-w-[26ch] headline transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:translate-x-2">
              {next.title}
            </span>
            <span aria-hidden className="text-bone transition-transform duration-500 group-hover:-rotate-45">
              <Arrow className="size-5" />
            </span>
          </Link>
        </Section>
      </nav>
    </main>
  );
}
