import { Reveal } from "@/components/Animations/Reveal";
import { TextReveal } from "@/components/Animations/TextReveal";
import Magnet from "@/components/effects/Magnet/Magnet";
import StarBorder from "@/components/effects/StarBorder/StarBorder";
import { pillClass, pillStar } from "@/components/Section/cta";
import { Lead } from "@/components/Section/Parts";
import { Ext } from "@/components/Section/Section";
import type { SiteContent } from "@/lib/cms";
import { Portrait } from "./Portrait";
import { SocialLinks } from "./SocialLinks";
import { ToolStrip } from "./ToolStrip";

/** The hero's two calls to action: the site's CTA pill, with a slower, brighter star that laps on hover. */
const star = { ...pillStar, duration: 4, glow: 0.6, hover: "lap" } as const;

/**
 * The opening screen, typography first: the social links and portrait in the left rail, the headline, intro and
 * figures in the wide column, then the tools I work in. From desktop up it fills the viewport, and the portrait
 * and the tool strip both sit on its bottom edge.
 */
export function Hero({ site }: { site: SiteContent }) {
  return (
    <section
      id="home"
      aria-label="Introduction"
      className="frame flex flex-col pb-16 pt-[calc(var(--spacing-header)+48px)] lg:min-h-svh lg:pb-10 lg:pt-[calc(var(--spacing-header)+clamp(64px,10svh,160px))]"
    >
      <div className="rail flex-1 gap-y-10 lg:grid-rows-[1fr_auto] lg:gap-y-16">
        {/* On phones this column dissolves into the grid so the headline comes straight after the
            icons, and the portrait drops below the tools instead of pushing the headline off the first screen. */}
        <div className="max-lg:contents lg:row-span-2 lg:flex lg:flex-col">
          <Reveal delay={0.85} className="max-lg:order-2">
            <SocialLinks />
          </Reveal>
          <Reveal delay={0.95} className="max-lg:order-5 max-lg:mt-4 lg:mt-auto lg:pt-10">
            <Portrait className="max-w-[240px] lg:max-w-[300px]" />
          </Reveal>
        </div>
        <div className="max-lg:order-3 max-lg:mt-4">
          <TextReveal
            as="h1"
            immediate
            delay={0.15}
            text={site.heroTitle.greeting}
            className="text-[clamp(2rem,4vw,3.5rem)] leading-[1.04] tracking-[-0.04em] text-bone"
          />
          <Reveal delay={0.35}>
            {/* one description: the designer line and the intro, together at the paragraph size */}
            <Lead className="mt-5 lg:mt-6">{[site.heroTitle.tagline, ...site.intro].join(" ")}</Lead>
            <dl className="mt-14 grid max-w-[640px] lg:mt-12 grid-cols-2 gap-x-6 gap-y-8 lg:gap-x-5 lg:gap-y-6 sm:grid-cols-4">
              {site.highlights.map((h) => (
                <div key={h.value} className="border-t border-line pt-3">
                  <dt className="text-bone">{h.value}</dt>
                  <dd className="text-mute">{h.label}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-12 flex flex-wrap gap-3 lg:mt-10">
              <Magnet padding={100} magnetStrength={2}>
                <StarBorder as="a" href={`#${site.heroCtas.primary.target}`} {...star} className={pillClass}>
                  {site.heroCtas.primary.label}
                  <span aria-hidden className="transition-transform duration-300 group-hover:translate-y-0.5">
                    ↓
                  </span>
                </StarBorder>
              </Magnet>
              <Magnet padding={100} magnetStrength={2}>
                <StarBorder
                  as="a"
                  href={site.resume}
                  target="_blank"
                  rel="noreferrer"
                  {...star}
                  direction="counterclockwise"
                  className={pillClass}
                >
                  Download Resume
                  <span aria-hidden className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                    ↗
                  </span>
                  <Ext />
                </StarBorder>
              </Magnet>
            </div>
          </Reveal>
        </div>
        <Reveal delay={0.7} className="self-end max-lg:order-4 max-lg:mt-4">
          <ToolStrip />
        </Reveal>
      </div>
    </section>
  );
}
