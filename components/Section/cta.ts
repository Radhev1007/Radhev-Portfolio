/**
 * The site's call-to-action pill: React Bits' StarBorder, a star running round a hairline on black, at the hero's
 * size. One definition for every CTA (hero, contact form, the "Let's Talk" band), so they cannot drift apart.
 *
 *   <StarBorder as="a" href="…" {...pillStar} className={pillClass}>Label <span aria-hidden>↗</span></StarBorder>
 */
export const pillStar = {
  radius: 999,
  color: "var(--color-bone)",
  backgroundColor: "var(--color-ink)",
  textColor: "var(--color-bone)",
  borderColor: "var(--color-line-strong)",
} as const;

export const pillClass = "group h-11 gap-2.5 !px-6 !py-0 text-ui !leading-none";
