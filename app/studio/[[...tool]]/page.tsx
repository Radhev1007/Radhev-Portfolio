import { NextStudio } from "next-sanity/studio";
import config from "@/sanity.config";
import { isSanityConfigured } from "@/sanity/env";

export const dynamic = "force-static";
export { metadata, viewport } from "next-sanity/studio";

/** The content editor. Until a Sanity project is connected it says what to set instead of failing. */
export default function StudioPage() {
  if (!isSanityConfigured) {
    return (
      <main style={{ minHeight: "100svh", display: "grid", placeItems: "center", padding: 24, background: "#000", color: "#fff", font: "15px/1.6 system-ui, sans-serif" }}>
        <div style={{ maxWidth: 520 }}>
          <h1 style={{ fontSize: 22, fontWeight: 500, margin: "0 0 12px" }}>Sanity isn&apos;t connected yet</h1>
          <p style={{ color: "#adadad", margin: 0 }}>
            Add <code>NEXT_PUBLIC_SANITY_PROJECT_ID</code> (and <code>NEXT_PUBLIC_SANITY_DATASET</code>) to the environment, then reload. SANITY.md in
            the repository has the steps.
          </p>
        </div>
      </main>
    );
  }
  return <NextStudio config={config} />;
}
