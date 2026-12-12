import { revalidatePath, revalidateTag } from "next/cache";
import { SPIKE_TAG } from "./cached";

export function revalidateAll() {
  revalidateTag(SPIKE_TAG, { expire: 0 });
  revalidatePath("/spike/s6");
  revalidatePath("/spike/s6/[slug]", "page");
  revalidatePath("/spike/s6/sitemap.xml");
  revalidatePath("/spike/s6", "layout");
}
