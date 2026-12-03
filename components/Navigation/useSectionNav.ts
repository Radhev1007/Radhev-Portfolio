"use client";

import { usePathname } from "next/navigation";
import type { MouseEvent } from "react";
import { useScrollTo } from "@/components/Providers/SmoothScroll";
import type { SectionId } from "@/lib/content";

/**
 * Links to the homepage's sections, shared by the header and the footer. Each one is a real link to `/#section`, so
 * it works from every page (a case study, the blog, the 404); on the homepage itself the click is taken over to
 * scroll smoothly there instead of jumping.
 */
export function useSectionNav() {
  const isHome = usePathname() === "/";
  const scrollTo = useScrollTo();

  const href = (id: SectionId) => (id === "home" ? "/" : `/#${id}`);

  /**
   * `before` runs on every page, e.g. to close the menu and restart smooth scrolling: the header outlives the
   * navigation, so a menu left open here would still be open over the homepage.
   */
  const onClick = (id: SectionId, before?: () => void) => (e: MouseEvent) => {
    before?.();
    if (!isHome) return; // the link itself navigates to /#id
    e.preventDefault();
    scrollTo(id);
    history.replaceState(null, "", href(id));
  };

  return { isHome, href, onClick };
}
