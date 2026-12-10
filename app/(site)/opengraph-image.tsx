import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { getContent, getShareImage } from "@/lib/cms";
import { site } from "@/lib/content";
import { fullName } from "@/lib/seo";
import { PRIMARY } from "@/lib/themeConfig";

/**
 * The card shown when the site is shared (LinkedIn, WhatsApp, X, Slack…):
 * name, role and positioning on the site's black, with the primary colour. Rendered
 * once at build time.
 */
export const dynamic = "force-static";
export const alt = `${fullName} — ${site.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const INK = "#000000",
  BONE = "#ffffff",
  DIM = "rgba(255,255,255,0.55)";

/** The uploaded share picture as a data address, or null when none is set or it is not a PNG or JPG. */
async function uploadedCard(src: string | null) {
  const type = src && { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg" }[src.split(".").pop()?.toLowerCase() ?? ""];
  if (!src || !type) return null;
  try {
    const file = await readFile(path.join(process.cwd(), "public", src));
    return `data:${type};base64,${file.toString("base64")}`;
  } catch {
    return null; // the file is missing: show the built-in card instead
  }
}

export default async function Image() {
  // the uploaded picture wins; otherwise the card shows the greeting and tagline set in the admin
  const uploaded = await uploadedCard(await getShareImage());
  if (uploaded) {
    return new ImageResponse(<img src={uploaded} width={size.width} height={size.height} style={{ objectFit: "cover" }} alt="" />, size);
  }
  const { greeting, tagline } = (await getContent()).site.heroTitle;
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: INK,
        color: BONE,
        padding: "72px 80px",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontSize: 28,
          letterSpacing: 6,
          textTransform: "uppercase",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ width: 18, height: 18, background: PRIMARY }} />
          {fullName}
        </div>
        <div style={{ color: DIM, fontSize: 24 }}>{site.url.replace(/^https?:\/\//, "")}</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div style={{ fontSize: 96, lineHeight: 1, letterSpacing: -3 }}>{greeting}</div>
        <div style={{ display: "flex", maxWidth: 960, fontSize: 40, lineHeight: 1.2, letterSpacing: -1, color: DIM }}>{tagline}</div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", fontSize: 26, color: DIM }}>
        {/* the tags take what is left beside the role, so the role keeps to the same right margin as the url above */}
        <div style={{ display: "flex", flex: 1, minWidth: 0, maxWidth: 520, marginRight: 40, lineHeight: 1.4 }}>
          Enterprise SaaS · Government platforms · Dashboards · Fintech · Design systems
        </div>
        <div
          style={{
            display: "flex",
            flexShrink: 0,
            color: BONE,
            letterSpacing: 3,
            textTransform: "uppercase",
            fontSize: 21,
            whiteSpace: "nowrap",
          }}
        >
          {site.role}
        </div>
      </div>
    </div>,
    size,
  );
}
