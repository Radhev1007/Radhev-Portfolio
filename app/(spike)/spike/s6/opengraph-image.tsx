import { ImageResponse } from "next/og";
import { getSnapshot } from "@/lib/spike/cached";

export const dynamic = "force-static";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const { items } = await getSnapshot();
  const titles = items.filter((i) => i.status === "published").map((i) => i.title);
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        height: "100%",
        background: "#111",
        color: "#fff",
        fontSize: 48,
        padding: 60,
      }}
    >
      <div>{`Spike S6: ${titles.length} published`}</div>
      <div style={{ fontSize: 32, marginTop: 24 }}>{titles.join(" / ") || "none"}</div>
    </div>,
    size,
  );
}
