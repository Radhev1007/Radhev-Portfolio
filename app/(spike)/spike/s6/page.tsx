import { draftAllowed } from "@/lib/spike/draft-access";
import { getSnapshot } from "@/lib/spike/cached";

export default async function Page() {
  const isEnabled = await draftAllowed();
  const snap = await getSnapshot();
  const items = snap.items.filter((i) => isEnabled || i.status === "published");
  return (
    <main>
      <h1>Spike S6 list</h1>
      <p data-draft-mode={String(isEnabled)}>draft mode: {String(isEnabled)}</p>
      <ul>
        {items.map((i) => (
          <li key={i.slug} data-status={i.status}>
            <a href={`/spike/s6/${i.slug}`}>{i.title}</a> [{i.status}]
          </li>
        ))}
      </ul>
    </main>
  );
}
