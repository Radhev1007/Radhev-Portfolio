// S6 store, r2 mode: one small JSON file in the dev public bucket, read through its public address.
import { SPIKE_PUBLIC_BASE } from "./r2-public";
import { assertSpikeTarget, parseState, SPIKE_BUCKET, STATE_KEY, type Snapshot } from "./r2-target";

export async function readR2Snapshot(): Promise<Snapshot> {
  assertSpikeTarget(SPIKE_BUCKET, STATE_KEY);
  const url = `${SPIKE_PUBLIC_BASE}/${STATE_KEY}?cb=${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const res = await fetch(url, { cache: "no-store" });
  if (res.status === 404) return { items: [], redirects: {} };
  if (!res.ok) throw new Error(`spike r2 read failed: ${res.status}`);
  const s = parseState(await res.json());
  return { items: s.items, redirects: s.redirects };
}
