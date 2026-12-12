import { draftMode } from "next/headers";
import { denyUnlessToken } from "@/lib/spike/guard";

// POST only: Next's docs advise against switching Draft Mode with a GET (no GET export = 405).
export async function POST(req: Request) {
  const denied = denyUnlessToken(req);
  if (denied) return denied;
  const body = (await req.json().catch(() => ({}))) as { on?: boolean };
  const dm = await draftMode();
  if (body.on === false) dm.disable();
  else dm.enable();
  return Response.json({ enabled: body.on !== false });
}
