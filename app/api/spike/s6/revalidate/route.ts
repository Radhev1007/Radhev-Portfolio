import { denyUnlessToken } from "@/lib/spike/guard";
import { revalidateAll } from "@/lib/spike/revalidate";

export async function POST(req: Request) {
  const denied = denyUnlessToken(req);
  if (denied) return denied;
  revalidateAll();
  return Response.json({ revalidated: true, at: Date.now() });
}
