// Preview version: there is no server-side store under Option A, so a draft is shown on Next's own bypass cookie alone.
// This is what S6 6.5 records on the Preview: that cookie is not revocable (see docs, finding in S6.md).
import { draftMode } from "next/headers";

export async function draftAllowed(): Promise<boolean> {
  return (await draftMode()).isEnabled;
}
