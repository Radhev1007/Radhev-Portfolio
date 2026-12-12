// Spike guard: every spike endpoint calls denyUnlessToken() first, before any work and before the body is read.
import { createHash, timingSafeEqual } from "node:crypto";
import { SPIKE_TOKEN_SHA256 } from "./token-hash";

export function tokenMatches(header: string | null, hashHex: string = SPIKE_TOKEN_SHA256): boolean {
  if (!header) return false;
  const a = createHash("sha256").update(header).digest();
  const b = Buffer.from(hashHex, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}

export function denyUnlessToken(req: Request): Response | null {
  if (tokenMatches(req.headers.get("x-spike-token"))) return null;
  return new Response("unauthorized", { status: 401, headers: { "cache-control": "no-store" } });
}
