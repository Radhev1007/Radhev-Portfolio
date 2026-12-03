"use client";

import dynamic from "next/dynamic";
import ScrollFloat from "@/components/effects/ScrollFloat/ScrollFloat";
import StarBorder from "@/components/effects/StarBorder/StarBorder";
import { pillClass, pillStar } from "@/components/Section/cta";
import { telHref } from "@/lib/content";

/** WebGPU runs in the browser only, so the galaxy is never rendered on the server. */
const SpiralGalaxy = dynamic(() => import("@/components/effects/SpiralGalaxy/SpiralGalaxy").then((m) => m.SpiralGalaxy), {
  ssr: false,
  loading: () => null,
});

type Band = { line: string; narrowLines: string[]; cta: string };

/**
 * The display line before the contact section, written in stars: vgpu's Spiral Galaxy example with its stars
 * gathering out of the sky into the words as the band comes into view. Where WebGPU is unavailable the line
 * rises in letter by letter instead (React Bits' ScrollFloat, with the usage example's settings).
 */
function Fallback({ line }: { line: string }) {
  return (
    <div className="flex h-full items-center justify-center">
      <ScrollFloat
        effect="float"
        splitBy="chars"
        direction="up"
        order="start"
        fromColor="currentColor"
        animationDuration={1}
        ease="back.inOut(2)"
        scrollStart="center bottom+=50%"
        scrollEnd="bottom bottom-=40%"
        stagger={0.03}
        distance={120}
        stretch={2.3}
        smoothing={0}
        containerClassName="!my-0 text-bone"
        textClassName="!leading-[1.1] tracking-[-0.04em]"
      >
        {line}
      </ScrollFloat>
    </div>
  );
}

/** `phone` is the contact number from the content (the Studio's when set), so the call link follows it. */
export function FloatBand({ phone, band }: { phone: string; band: Band }) {
  return (
    <div className="relative h-[70svh] min-h-[420px] overflow-hidden border-t border-line bg-ink lg:h-[80svh]">
      <div className="frame h-full text-center">
        <SpiralGalaxy
          lines={[band.line]}
          narrowLines={band.narrowLines}
          heading={<h2 className="sr-only">{band.line}</h2>}
          fallback={<Fallback line={band.line} />}
        />
      </div>
      {/* the call to action under the starry line, the same star-bordered pill as the hero's buttons */}
      <div className="pointer-events-none absolute inset-x-0 bottom-[14%] z-10 flex justify-center lg:bottom-[18%]">
        <StarBorder as="a" href={telHref(phone)} {...pillStar} className={`${pillClass} pointer-events-auto`}>
          {band.cta}
          <span aria-hidden className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">↗</span>
        </StarBorder>
      </div>
    </div>
  );
}
