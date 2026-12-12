import { getSnapshot } from "@/lib/spike/cached";

export const dynamic = "force-static";
export const revalidate = 3600;

export async function GET() {
  const { items } = await getSnapshot();
  const urls = items.filter((i) => i.status === "published").map((i) => `<url><loc>https://spike.invalid/spike/s6/${i.slug}</loc></url>`);
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join("")}</urlset>`,
    {
      headers: { "content-type": "application/xml" },
    },
  );
}
