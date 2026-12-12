import type { Metadata } from "next";
import type { ReactNode } from "react";

// Temporary M1b spike (made-up data only). Not part of the site.
export const metadata: Metadata = { title: "Spike (temporary)", robots: { index: false, follow: false } };

export default function SpikeLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
