"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { GarageLauncher } from "@/components/Garage/Garage";
import { useLenis } from "@/components/Providers/SmoothScroll";
import type { SectionId } from "@/lib/content";
import { ease } from "@/lib/motion";
import { Logo } from "./Logo";
import { useSectionNav } from "./useSectionNav";

type Props = {
  /** The name as shown, for the logo's label. */
  brand: string;
  /** The contact email, from the Studio when set there (lib/cms.ts). */
  email: string;
  /** The menu's sections in order, with their words (Studio → Website → Labels). */
  items: { id: SectionId; label: string }[];
  labels: { menu: string; writing: string };
  /** Whether anything is published on /blog; the Writing link is left out until something is. */
  hasPosts: boolean;
};

/**
 * The reference's header: a black bar `--spacing-header` tall (67px) with a hairline, the name on the left and the
 * links on the right. On the homepage the links scroll smoothly to their section and the current one turns white;
 * on a case study they go to the homepage section. Below `md` the links move into a full-screen menu.
 */
export function Navigation({ brand, email, items, labels, hasPosts }: Props) {
  const { isHome, href, onClick: sectionClick } = useSectionNav();
  const lenis = useLenis();
  const [active, setActive] = useState<SectionId>("home");
  const [menuOpen, setMenuOpen] = useState(false);
  const [fullScreen, setFullScreen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const firstLink = useRef<HTMLAnchorElement>(null);

  // which section is under the reading line
  useEffect(() => {
    if (!isHome) return;
    const els = items.map((n) => document.getElementById(n.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id as SectionId)),
      { rootMargin: "-35% 0px -60% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [isHome, items]);

  // the open menu pauses smooth scrolling, closes on Escape and hands focus back to its button. On phones it covers
  // the page, so it is a modal: Tab cycles between the menu button and the menu's links, and never reaches the
  // page hidden underneath.
  useEffect(() => {
    if (!menuOpen) return;
    const fullScreen = !window.matchMedia("(min-width: 768px)").matches;
    setFullScreen(fullScreen);
    if (fullScreen) lenis?.stop();
    firstLink.current?.focus();
    const button = menuButton.current;
    const trap = (e: KeyboardEvent) => {
      if (!fullScreen || e.key !== "Tab" || !header.current) return;
      const stops = [button, ...header.current.querySelectorAll<HTMLElement>("#site-menu a, #site-menu button")].filter(
        (el): el is HTMLElement => !!el,
      );
      const first = stops[0];
      const last = stops[stops.length - 1];
      const at = document.activeElement;
      if (e.shiftKey && (at === first || !header.current.contains(at))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (at === last || !header.current.contains(at))) {
        e.preventDefault();
        first.focus();
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
      else trap(e);
    };
    // the desktop menu is a small drop-down, so a press anywhere outside the header closes it
    const onPress = (e: PointerEvent) => {
      if (!fullScreen && !(e.target as Element).closest("header")) setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPress);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPress);
      lenis?.start();
      button?.focus({ preventScroll: true });
    };
  }, [menuOpen, lenis]);

  const go = (id: SectionId) =>
    sectionClick(id, () => {
      setMenuOpen(false);
      lenis?.start();
    });

  return (
    <header ref={header} className="fixed inset-x-0 top-0 z-50 h-header border-b border-line bg-ink">
      <nav aria-label="Primary" className="frame flex h-full items-center justify-between text-ui leading-[1.7]">
        <Link href="/" onClick={go("home")} aria-label={`${brand}, home`} className="flex items-center gap-3 text-bone">
          <Logo className="h-[22px] w-auto" />
        </Link>

        <div className="flex items-center gap-5 md:gap-7">
          <GarageLauncher className="opacity-60" />
          <button
            ref={menuButton}
            type="button"
            aria-expanded={menuOpen}
            aria-controls="site-menu"
            onClick={() => setMenuOpen((o) => !o)}
            className="group -mr-2 flex items-center gap-2 px-2 py-3 text-[13px] font-bold uppercase leading-none tracking-[0.03em] text-bone"
          >
            {labels.menu}
            <DotGrid open={menuOpen} />
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="site-menu"
            {...(fullScreen ? { role: "dialog", "aria-modal": true, "aria-label": labels.menu } : {})}
            className="fixed inset-x-0 bottom-0 top-header z-40 overflow-y-auto bg-ink md:absolute md:inset-x-auto md:bottom-auto md:right-[var(--gutter)] md:top-full md:overflow-visible md:border md:border-t-0 md:border-line md:px-6 md:py-5"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.35, ease: ease.outExpo }}
          >
            {/* phones: a full-screen list; from tablet up, a compact right-aligned stack under the button */}
            <ul className="gutter flex flex-col pt-6 md:items-end md:gap-1.5 md:p-0">
              {items.map((n, i) => (
                <li key={n.id} className="border-b border-line md:border-0">
                  <Link
                    ref={i === 0 ? firstLink : undefined}
                    href={href(n.id)}
                    onClick={go(n.id)}
                    aria-current={active === n.id ? "location" : undefined}
                    className={`block py-5 text-h1 leading-none tracking-[-0.033em] transition-colors duration-300 hover:text-bone focus-visible:text-bone md:py-0 md:text-[13px] md:font-bold md:uppercase md:leading-[1.35] md:tracking-[0.03em] ${active === n.id ? "text-bone" : "text-soft"}`}
                  >
                    {n.label}
                  </Link>
                </li>
              ))}
              {/* the blog is a page of its own, not a section to scroll to; shown once something is published */}
              {hasPosts && (
                <li className="border-b border-line md:border-0">
                  <Link
                    href="/blog"
                    onClick={() => { setMenuOpen(false); lenis?.start(); }}
                    className="block py-5 text-h1 leading-none tracking-[-0.033em] text-soft transition-colors duration-300 hover:text-bone focus-visible:text-bone md:py-0 md:text-[13px] md:font-bold md:uppercase md:leading-[1.35] md:tracking-[0.03em]"
                  >
                    {labels.writing}
                  </Link>
                </li>
              )}
              <li className="md:mt-3">
                <a href={`mailto:${email}`} className="block py-5 text-ui text-mute transition-colors duration-300 hover:text-bone md:py-0">
                  {email}
                </a>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

/** Four squares in a two-by-two grid, as on the reference menu button; they turn into diamonds when the menu opens. */
function DotGrid({ open }: { open: boolean }) {
  return (
    <motion.svg
      aria-hidden
      viewBox="0 0 6 6"
      className="size-3"
      fill="currentColor"
      animate={{ rotate: open ? 45 : 0 }}
      transition={{ duration: 0.45, ease: ease.outExpo }}
    >
      <rect width="2" height="2" />
      <rect x="4" width="2" height="2" />
      <rect y="4" width="2" height="2" />
      <rect x="4" y="4" width="2" height="2" />
    </motion.svg>
  );
}
