import Magnet from "@/components/effects/Magnet/Magnet";
import { SOCIAL_ICONS, SocialGlyph, type SocialIcon } from "./SocialIcons";

type Profile = { label: string; href: string; icon: string };

/**
 * Profile links as round hairline buttons that fill with the primary colour on hover, set at the top of the hero's left rail:
 * stacked in a column from desktop up, in a row on phones so the headline stays on the first screen. Each one
 * leans toward a nearby pointer (React Bits' Magnet).
 */
export function SocialLinks({ profiles: all }: { profiles: Profile[] }) {
  // only the profiles with an icon the site can draw, in the order the content lists them
  const profiles = all.flatMap((p) => (p.icon in SOCIAL_ICONS ? [{ ...p, icon: p.icon as SocialIcon }] : []));
  return (
    <ul aria-label="Profiles" className="flex items-center gap-2.5 lg:flex-col lg:items-start">
      {profiles.map((p) => (
        <li key={p.label}>
          <Magnet padding={40} magnetStrength={3}>
            <a
              href={p.href}
              target="_blank"
              rel="noreferrer"
              aria-label={`${p.label} (opens in a new tab)`}
              title={p.label}
              className="grid size-10 place-items-center rounded-full border border-line-strong text-soft transition-[background-color,border-color,color,transform] duration-300 hover:-translate-y-0.5 hover:border-primary hover:bg-primary hover:text-ink focus-visible:border-primary focus-visible:bg-primary focus-visible:text-ink"
            >
              <SocialGlyph name={p.icon} className="size-[17px]" />
            </a>
          </Magnet>
        </li>
      ))}
    </ul>
  );
}
