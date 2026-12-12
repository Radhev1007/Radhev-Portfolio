import { readFileSync } from "node:fs";
import os from "node:os";
import sharp from "sharp";
import { denyUnlessToken } from "@/lib/spike/guard";

// What the container itself says its memory limit is (Linux cgroups). Null when not readable or unlimited.
function cgroupMb(files: string[]): number | null {
  for (const f of files) {
    try {
      const v = readFileSync(f, "utf8").trim();
      if (/^\d+$/.test(v) && Number(v) < 2 ** 50) return Math.round(Number(v) / 1048576);
    } catch {
      /* not on this platform */
    }
  }
  return null;
}

// Raw binary body in, sizes (and optionally a re-encode with timing and memory) out. Nothing is stored.
export async function POST(req: Request) {
  const denied = denyUnlessToken(req);
  if (denied) return denied;
  const buf = Buffer.from(await req.arrayBuffer());
  const reencode = new URL(req.url).searchParams.get("reencode") === "1";
  const out: Record<string, unknown> = { bytes: buf.length };
  if (reencode) {
    const rssBefore = process.memoryUsage().rss;
    const t0 = performance.now();
    const img = sharp(buf, { limitInputPixels: 8000 * 8000 });
    const meta = await img.metadata();
    const encoded = await img.rotate().jpeg({ quality: 80 }).toBuffer();
    out.ms = Math.round(performance.now() - t0);
    out.width = meta.width;
    out.height = meta.height;
    out.reencodedBytes = encoded.length;
    out.rssBeforeMb = Math.round(rssBefore / 1048576);
    out.rssAfterMb = Math.round(process.memoryUsage().rss / 1048576);
    out.peakRssMb = Math.round(process.resourceUsage().maxRSS / 1024);
  }
  out.memoryLimitMb = process.env.AWS_LAMBDA_FUNCTION_MEMORY_SIZE ? Number(process.env.AWS_LAMBDA_FUNCTION_MEMORY_SIZE) : null;
  out.cgroupLimitMb = cgroupMb(["/sys/fs/cgroup/memory.max", "/sys/fs/cgroup/memory/memory.limit_in_bytes"]);
  out.cgroupPeakMb = cgroupMb(["/sys/fs/cgroup/memory.peak", "/sys/fs/cgroup/memory/memory.max_usage_in_bytes"]);
  out.hostTotalMemMb = Math.round(os.totalmem() / 1048576);
  out.node = process.version;
  out.platform = process.platform;
  return Response.json(out);
}
