import type { Transition, Variants } from "framer-motion";

/** Shared easing curves — keep motion consistent across the site. */
export const ease = {
  outExpo: [0.16, 1, 0.3, 1] as const,
  inOutQuart: [0.76, 0, 0.24, 1] as const,
  outQuart: [0.25, 1, 0.5, 1] as const,
};

export const duration = { fast: 0.35, base: 0.7, slow: 1.1, cinematic: 1.4 };

export const transition = (delay = 0, d = duration.base): Transition => ({
  duration: d,
  delay,
  ease: ease.outExpo,
});

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: (delay: number = 0) => ({ opacity: 1, y: 0, transition: transition(delay) }),
};

export const blurIn: Variants = {
  hidden: { opacity: 0, filter: "blur(12px)", y: 16 },
  show: (delay: number = 0) => ({
    opacity: 1,
    filter: "blur(0px)",
    y: 0,
    transition: transition(delay, duration.slow),
  }),
};

export const viewportOnce = { once: true, margin: "0px 0px -8% 0px" } as const;
