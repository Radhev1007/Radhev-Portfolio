import Link from "next/link";
import { Reveal } from "@/components/Animations/Reveal";
import { Chip, Ext } from "@/components/Section/Section";
import { Headline, Lead, linkClass } from "@/components/Section/Parts";
import { site, workPath, workSection, type Project } from "@/lib/content";
// `site` here is the built-in content on purpose: profile links are not edited in the Studio
import { ProjectImage } from "./ProjectImage";

/** The profiles shown as pills under the intro, where the rest of the work lives. */
const profiles = site.socials.filter((s) => s.label === "Behance" || s.label === "Dribbble");

/**
 * Selected work: the section label, headline and intro and the profile pills in a left column that stays in view (from desktop up); the projects stacked in the
 * wide column beside it, each a cover with its title, description, details, tags and links underneath.
 * All text uses the site's existing type styles.
 */
export function Projects({ projects }: { projects: Project[] }) {
  return (
    <section id="work" aria-labelledby="work-title" className="scroll-mt-header border-t border-line">
      <div className="frame rail gap-y-14 py-20 lg:py-24">
        <div className="lg:sticky lg:top-[calc(var(--spacing-header)+40px)] lg:self-start lg:pr-8">
          <Reveal>
            <h2 id="work-title" className="label">
              {workSection.label}
            </h2>
            <div className="mt-8">
              <Headline>{workSection.headline}</Headline>
              <Lead className="mt-5">{workSection.description}</Lead>
            </div>
            <ul aria-label="More work on" className="mt-8 flex flex-wrap gap-2.5">
              {profiles.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block rounded-full border border-line-strong px-4 py-2 text-ui leading-none text-soft transition-colors duration-300 hover:border-bone hover:text-bone focus-visible:border-bone focus-visible:text-bone"
                  >
                    {s.label}
                    <Ext />
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <ul className="flex flex-col gap-20 lg:gap-24">
          {projects.map((p, i) => (
            <li key={p.slug}>
              <ProjectCard p={p} first={i === 0} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function ProjectCard({ p, first }: { p: Project; first: boolean }) {
  const [discipline, kind, industry] = p.categories;
  const meta = [p.client, industry].filter(Boolean).join(" · ");
  return (
    <Reveal>
      <article>
        <Link href={workPath(p)} aria-label={`Read the case study: ${p.title}`} className="block">
          {/* a project from the Studio may not have a cover yet: keep the frame, without an image that has no source */}
          {p.image ? (
            <ProjectImage src={p.image} alt={p.imageAlt ?? p.title} priority={first} />
          ) : (
            <div aria-hidden className="aspect-[808/632] rounded-card bg-ink-2" />
          )}
        </Link>
        <div className="mt-7 flex flex-col gap-2 text-ui leading-[1.7]">
          <div className="flex items-start justify-between gap-5">
            <h3 className="mb-1 max-w-[22ch] headline">{p.title}</h3>
            {p.story.year && (
              <span className="mt-1 shrink-0">
                <Chip>{p.story.year}</Chip>
              </span>
            )}
          </div>
          <p className="max-w-[60ch] text-soft">{p.description}</p>
          <p className="text-mute">
            {meta}
            <span className="block">{p.role}</span>
          </p>
          <ul aria-label="Categories" className="mt-3 flex flex-wrap gap-1.5">
            {p.status && (
              <li>
                <Chip>{p.status}</Chip>
              </li>
            )}
            {[discipline, kind, industry].filter(Boolean).map((c) => (
              <li key={c}>
                <Chip>{c}</Chip>
              </li>
            ))}
          </ul>
          <p className="mt-3 flex flex-wrap gap-x-5">
            <Link href={workPath(p)} className={linkClass}>
              Explore project
            </Link>
            {p.href && (
              <a href={p.href} target="_blank" rel="noreferrer" className={linkClass}>
                Behance
                <Ext />
              </a>
            )}
          </p>
        </div>
      </article>
    </Reveal>
  );
}
