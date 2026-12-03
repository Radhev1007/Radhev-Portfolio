import { CopySection } from "@/components/Section/Parts";
import { approach, approachSection } from "@/lib/content";
import { ApproachList } from "./ApproachList";

/** How I work: the section headline, then the six steps, each with its picture on hover. */
export function Approach() {
  return (
    <CopySection id="approach" copy={approachSection}>
      <ApproachList items={approach} />
    </CopySection>
  );
}
