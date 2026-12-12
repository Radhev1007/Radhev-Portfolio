import { hash, verify } from "@node-rs/argon2";
import { denyUnlessToken } from "@/lib/spike/guard";

const PASSWORD = "made-up-spike-password-not-real";
const OPTS = { memoryCost: 19456, timeCost: 2, parallelism: 1 };

export async function POST(req: Request) {
  const denied = denyUnlessToken(req);
  if (denied) return denied;
  const t0 = performance.now();
  const h = await hash(PASSWORD, OPTS);
  const t1 = performance.now();
  const okRight = await verify(h, PASSWORD);
  const t2 = performance.now();
  const okWrong = await verify(h, "a-wrong-made-up-password");
  const t3 = performance.now();
  return Response.json({
    hashPrefix: h.slice(0, 30),
    hashMs: Math.round(t1 - t0),
    verifyRightMs: Math.round(t2 - t1),
    verifyWrongMs: Math.round(t3 - t2),
    verifyRight: okRight,
    verifyWrong: okWrong,
    node: process.version,
    platform: process.platform,
    arch: process.arch,
  });
}
