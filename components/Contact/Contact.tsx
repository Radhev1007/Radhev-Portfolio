import { Reveal } from "@/components/Animations/Reveal";
import { Headline, Lead } from "@/components/Section/Parts";
import { Ext, Section } from "@/components/Section/Section";
import type { Content } from "@/lib/cms";
import type { LinkItem } from "@/lib/content";
import { ContactForm, type FormLabels } from "./ContactForm";

type Props = Pick<Content, "contactSection"> & { links: LinkItem[]; email: string; formLabels: FormLabels };

/** Connect: the closing statement, the form, then the ways to reach me below it (Studio → Website → Contact). */
export function Contact({ contactSection, links, email, formLabels }: Props) {
  return (
    <Section id="contact" title={contactSection.label}>
      <Reveal>
        <Headline>{contactSection.headline}</Headline>
        <div className="mt-5 flex flex-col gap-4">
          {contactSection.description.map((p) => (
            <Lead key={p}>{p}</Lead>
          ))}
        </div>
      </Reveal>
      <div className="mt-12 max-w-[760px]">
        <ContactForm email={email} labels={formLabels} />
      </div>
      <div className="mt-16">
        <ul className="grid grid-cols-1 gap-x-5 text-ui leading-[1.7] sm:grid-cols-2">
          {links.map((l) => ({ ...l, external: /^https?:\/\//.test(l.href) })).map(
            (l) => (
              <li key={l.label} className="border-t border-line">
                <a
                  href={l.href}
                  {...(l.external ? { target: "_blank", rel: "noreferrer" } : {})}
                  className="group flex items-center justify-between gap-4 py-4 text-soft transition-colors duration-300 hover:text-bone focus-visible:text-bone"
                >
                  <span>
                    {l.label}
                    {l.external && <Ext />}
                  </span>
                  <span
                    aria-hidden
                    className="text-mute transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-bone"
                  >
                    ↗
                  </span>
                </a>
              </li>
            ),
          )}
        </ul>
      </div>
    </Section>
  );
}
