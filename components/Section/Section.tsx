import type { ReactNode } from "react";

type Props = {
  id: string;
  /** The section's label, set in the left rail as in the reference. It is the section's h2. */
  title: string;
  children: ReactNode;
  className?: string;
};

/**
 * The reference's one repeating layout: a hairline, then a grey label in a left rail and the content in
 * the wide column beside it. Below `lg` the rail stacks above the content.
 */
export function Section({ id, title, children, className = "" }: Props) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-header border-t border-line">
      <div className={`frame rail gap-y-8 py-20 lg:gap-y-6 lg:py-24 ${className}`}>
        <h2 id={`${id}-title`} className="label">
          {title}
        </h2>
        <div>{children}</div>
      </div>
    </section>
  );
}

/** A small grey tag, as the reference sets its project categories and external-link marks. */
export function Chip({ children }: { children: ReactNode }) {
  return (
    <span className="inline-block rounded-[2px] bg-ink-3 px-1.5 py-[5px] text-chip font-medium leading-none tracking-[0.3px] text-mute">
      {children}
    </span>
  );
}

/** Marks a link that leaves the site, for screen readers only: nothing is drawn. */
export function Ext() {
  return <span className="sr-only"> (opens in a new tab)</span>;
}
