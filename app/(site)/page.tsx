import { Contact } from "@/components/Contact/Contact";
import { Experience } from "@/components/Experience/Experience";
import { Hero } from "@/components/Hero/Hero";
import { Projects } from "@/components/Projects/Projects";
import { FloatBand } from "@/components/FloatBand/FloatBand";
import { About } from "@/components/About/About";
import { Approach } from "@/components/Approach/Approach";
import { getContent } from "@/lib/cms";
import { homeJsonLd, jsonLdString } from "@/lib/seo";

/**
 * Hero → about → selected work → approach → experience → a closing line → contact. Every section's words and
 * pictures come from the content (lib/cms.ts): the Studio's where written there, the built-in text otherwise.
 */
export default async function Home() {
  const c = await getContent();
  return (
    <main id="main">
      {/* structured data for search engines: the person, the site and the selected work (lib/seo.ts) */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(homeJsonLd(c)) }} />
      <Hero site={c.site} portrait={c.portrait} tools={c.tools} resumeLabel={c.labels.resumeCta} />
      <About aboutSection={c.aboutSection} about={c.about} aboutClosing={c.aboutClosing} />
      <Projects
        projects={c.projects}
        section={c.workSection}
        links={c.workLinks}
        labels={{ explore: c.labels.exploreProject, behance: c.labels.behanceLink }}
      />
      <div>
        <Approach section={c.approachSection} steps={c.approach} />
        <Experience experience={c.experience} section={c.experienceSection} contributionsLabel={c.labels.keyContributions} />
        <FloatBand phone={c.site.phone} band={c.band} />
        <Contact
          contactSection={c.contactSection}
          links={c.contactLinks}
          email={c.site.email}
          formLabels={{
            name: c.labels.formName,
            email: c.labels.formEmail,
            message: c.labels.formMessage,
            send: c.labels.formSend,
            sending: c.labels.formSending,
            sent: c.labels.formSent,
          }}
        />
      </div>
    </main>
  );
}
