import Link from "next/link";
import { Arrow } from "@/components/Animations/Arrow";

/**
 * The way back up from a page, set at the top of its rail: "← Selected work" on a case study, "← Writing" on a post.
 * The label is one text node after the arrow, as the pages wrote it.
 */
export function BackLink({ href, children }: { href: string; children: string }) {
  return (
    <Link
      href={href}
      className="label inline-flex items-center gap-2 self-start transition-colors duration-300 hover:text-bone focus-visible:text-bone"
    >
      <Arrow className="size-3 rotate-180" />
      {` ${children}`}
    </Link>
  );
}
