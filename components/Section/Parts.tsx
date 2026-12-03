import type { ReactNode } from "react";
import { Reveal } from "@/components/Animations/Reveal";
import { Section } from "@/components/Section/Section";
import type { SectionCopy } from "@/lib/content";

/** The headline every homepage section opens with (the `headline` utility), one level below the section's label. */
export function Headline({ children }: { children: ReactNode }) {
  return <h3 className="max-w-[26ch] headline">{children}</h3>;
}

/** A grey supporting paragraph. */
export function Lead({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`max-w-[56ch] text-ui leading-[1.7] text-mute ${className}`}>{children}</p>;
}

/** A section with the rail label, the headline and the optional lead, then whatever follows. */
export function CopySection({ id, copy, children }: { id: string; copy: SectionCopy; children?: ReactNode }) {
  return (
    <Section id={id} title={copy.label}>
      <Reveal>
        <Headline>{copy.headline}</Headline>
        {copy.description && <Lead className="mt-5">{copy.description}</Lead>}
      </Reveal>
      {children && <div className="mt-14 lg:mt-16">{children}</div>}
    </Section>
  );
}

/** An underlined inline link in the body text (project cards, case studies). */
export const linkClass =
  "text-bone underline decoration-line-strong underline-offset-4 transition-colors duration-300 hover:decoration-bone focus-visible:decoration-bone";
