import { draftAllowed } from "@/lib/spike/draft-access";
import { notFound, permanentRedirect } from "next/navigation";
import { getSnapshot } from "@/lib/spike/cached";

export async function generateStaticParams() {
  try {
    const s = await getSnapshot();
    return s.items.filter((i) => i.status === "published").map((i) => ({ slug: i.slug }));
  } catch {
    return [];
  }
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const isEnabled = await draftAllowed();
  const snap = await getSnapshot();
  const item = snap.items.find((i) => i.slug === slug);
  if (!item) {
    const to = snap.redirects[slug];
    if (to) permanentRedirect(`/spike/s6/${to}`);
    notFound();
  }
  if (item.status !== "published" && !isEnabled) notFound();
  return (
    <main>
      <h1>{item.title}</h1>
      <p data-status={item.status}>status: {item.status}</p>
    </main>
  );
}
