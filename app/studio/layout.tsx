import type { ReactNode } from "react";

/** The Studio's own root layout: none of the site's header, footer, cursor or smooth scrolling. */
export default function StudioLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
