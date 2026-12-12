// What the spike may touch in R2: one bucket, one prefix, made-up data only (EXECUTION_CHECKLIST 4.9).
export const SPIKE_BUCKET = "radhev-cms-dev-public";
export const SPIKE_PREFIX = "spike-m1b/";
export const STATE_KEY = `${SPIKE_PREFIX}s6/state.json`;

export type ItemStatus = "published" | "draft" | "scheduled";
export type Item = { slug: string; title: string; status: ItemStatus; publishedAt: string | null };
export type Snapshot = { items: Item[]; redirects: Record<string, string> };
export type State = Snapshot & { synthetic: true };

export function assertSpikeTarget(bucket: string, key: string): void {
  if (bucket !== SPIKE_BUCKET) throw new Error(`spike guard: bucket ${bucket} is not ${SPIKE_BUCKET}`);
  if (!key.startsWith(SPIKE_PREFIX) || key.includes("..")) throw new Error(`spike guard: key is outside ${SPIKE_PREFIX}`);
}

export function parseState(raw: unknown): State {
  const o = raw as Partial<State> | null;
  if (!o || o.synthetic !== true) throw new Error("spike guard: object is not marked synthetic");
  if (!Array.isArray(o.items)) throw new Error("spike guard: bad items");
  return { synthetic: true, items: o.items, redirects: o.redirects ?? {} };
}
