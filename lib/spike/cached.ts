// The caching model under test (DEC-06 start): data read through Next's tagged data cache.
import { unstable_cache } from "next/cache";
import { readR2Snapshot } from "./store-r2";

export const SPIKE_TAG = "spike-items";

export const getSnapshot = unstable_cache(readR2Snapshot, ["spike-snapshot"], { tags: [SPIKE_TAG] });
