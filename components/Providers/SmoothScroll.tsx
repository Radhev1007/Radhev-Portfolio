"use client";

// Smooth scrolling for the whole site (Lenis), shared through a context so other parts can pause it.
import { MotionConfig } from "framer-motion";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { usePrefersReducedMotion } from "@/lib/hooks";

/**
 * Where to scroll so a section lands just below the fixed header: its place in the page, less its own
 * `scroll-mt-header` (the header's height, `--spacing-header` in styles/globals.css).
 *
 * - Measured from layout (offsetTop), not getBoundingClientRect: a page arriving from another one is still in its
 *   entrance animation, shifted 10px down, and a measure that includes the transform landed 10px under the header.
 * - The header's height is not subtracted again: an extra offset used to put it in twice, on top of the section's
 *   scroll margin, leaving a header-sized gap above every section the menu scrolled to.
 */
function sectionTop(el: HTMLElement) {
  let top = 0;
  for (let node: HTMLElement | null = el; node; node = node.offsetParent as HTMLElement | null) top += node.offsetTop;
  const margin = Number.parseFloat(getComputedStyle(el).scrollMarginTop);
  return Math.max(0, top - (Number.isNaN(margin) ? 0 : margin));
}

const LenisContext = createContext<Lenis | null>(null);

export const useLenis = () => useContext(LenisContext);

/** Scrolls to an element id using Lenis when available, native otherwise. */
export function useScrollTo() {
  const lenis = useLenis();
  return (id: string) => {
    const el = id === "home" ? null : document.getElementById(id);
    if (id !== "home" && !el) return;
    const top = el ? sectionTop(el) : 0;
    if (lenis) lenis.scrollTo(top, { duration: 1.4 });
    else window.scrollTo({ top });
  };
}

export function SmoothScroll({ children }: { children: ReactNode }) {
  const reduced = usePrefersReducedMotion();
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useEffect(() => {
    if (reduced) return;
    const instance = new Lenis({ lerp: 0.1, wheelMultiplier: 1, smoothWheel: true });
    let frame = requestAnimationFrame(function raf(time) {
      instance.raf(time);
      frame = requestAnimationFrame(raf);
    });
    setLenis(instance);
    if (process.env.NODE_ENV === "development") (window as unknown as { __lenis?: Lenis }).__lenis = instance;
    return () => {
      cancelAnimationFrame(frame);
      instance.destroy();
      setLenis(null);
    };
  }, [reduced]);

  // On every route change: land at the top (or on the #hash target) and
  // resync Lenis with the new document height.
  const pathname = usePathname();
  useEffect(() => {
    const id = window.location.hash.slice(1);
    const frame = requestAnimationFrame(() => {
      lenis?.resize();
      const target = id ? document.getElementById(id) : null;
      if (target) {
        const top = sectionTop(target);
        if (lenis) lenis.scrollTo(top, { immediate: true, force: true });
        else window.scrollTo(0, top);
      } else {
        window.scrollTo(0, 0);
        lenis?.scrollTo(0, { immediate: true, force: true });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname, lenis]);

  // reducedMotion="user": framer-motion drops transform animations for
  // visitors who prefer reduced motion, keeping only gentle opacity fades.
  return (
    <MotionConfig reducedMotion="user">
      <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>
    </MotionConfig>
  );
}
