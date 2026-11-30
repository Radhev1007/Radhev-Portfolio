import { Contact } from "@/components/Contact/Contact";
import { Experience } from "@/components/Experience/Experience";
import { Hero } from "@/components/Hero/Hero";
import { Projects } from "@/components/Projects/Projects";
import { FloatBand } from "@/components/Sections/FloatBand";
import { About, Approach } from "@/components/Sections/Sections";
import { getContent } from "@/lib/cms";
import { homeJsonLd, jsonLdString } from "@/lib/seo";

/**
 * Hero → about → selected work → approach → experience → a closing line → contact.
 */
export default async function Home() {
  const c = await getContent();
  return (
    <main id="main">
      {/* structured data for search engines: the person, the site and the selected work (lib/seo.ts) */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(homeJsonLd()) }} />
      <Hero site={c.site} />
      <About aboutSection={c.aboutSection} about={c.about} aboutClosing={c.aboutClosing} />
      <Projects projects={c.projects} />
      <div>
        <Approach />
        <Experience experience={c.experience} />
        <FloatBand />
        <Contact site={c.site} contactSection={c.contactSection} />
      </div>
    </main>
  );
}
