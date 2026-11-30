import { revalidateTag } from "next/cache";
import type { NextRequest } from "next/server";
import { parseBody } from "next-sanity/webhook";
import { SANITY_TAG } from "@/sanity/lib/client";

/**
 * Sanity calls this when content is published (sanity.io/manage → API → Webhooks; see SANITY.md), and the site
 * drops its cached copy, so the change shows on the next visit instead of within the hour. The shared secret
 * (SANITY_REVALIDATE_SECRET) proves the call came from Sanity.
 */
export async function POST(req: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) return new Response("SANITY_REVALIDATE_SECRET is not set", { status: 500 });
  try {
    const { isValidSignature, body } = await parseBody<{ _type?: string }>(req, secret, true);
    if (!isValidSignature) return new Response("Invalid signature", { status: 401 });
    revalidateTag(SANITY_TAG, { expire: 0 });
    return Response.json({ revalidated: true, type: body?._type ?? null });
  } catch (e) {
    console.error("[revalidate]", e);
    return new Response("Bad request", { status: 400 });
  }
}
