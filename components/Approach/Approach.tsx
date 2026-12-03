import { CopySection } from "@/components/Section/Parts";
import type { SectionCopy } from "@/lib/content";
import { ApproachList } from "./ApproachList";

type Step = { title: string; body: string; image: string };

/** How I work: the section headline, then the steps, each with its picture on hover (Studio → Website → Approach). */
export function Approach({ section, steps }: { section: SectionCopy; steps: Step[] }) {
  return (
    <CopySection id="approach" copy={section}>
      <ApproachList items={steps} />
    </CopySection>
  );
}
