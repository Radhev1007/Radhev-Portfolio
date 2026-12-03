import type { ReactNode } from "react";

/**
 * A short fade-and-rise as each page mounts, so moving between the homepage and a case study is not a hard cut.
 *
 * It is a CSS animation (`page-in` in styles/globals.css), not a script one: the page is in the HTML at full
 * opacity, so it paints as soon as the CSS arrives, with or without JavaScript, instead of waiting hidden for the
 * page to hydrate. A template remounts on every navigation, so the animation replays on each new page as before.
 *
 * Fill mode `backwards`, not `both`: once it ends the wrapper carries no transform, because any transform would make
 * it the containing block for the `position: fixed` elements inside the page (the approach picture, tool tooltips).
 */
export default function Template({ children }: { children: ReactNode }) {
  return <div className="animate-[page-in_0.7s_var(--ease-out-expo)_backwards]">{children}</div>;
}
