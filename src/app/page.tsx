import { Intro } from "@/components/layout/Intro";
import { Hero } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { Skills } from "@/components/sections/Skills";
import { Projects } from "@/components/sections/Projects";
import { Experience } from "@/components/sections/Experience";
import { Contact } from "@/components/sections/Contact";
import { Footer } from "@/components/layout/Footer";
import { getProjects } from "@/lib/data";

// ISR: data from a database/CMS is re-fetched at most once per hour.
// On-demand refresh route is task P0-09 (see docs/10-data-layer-and-legacy.md).
export const revalidate = 3600;

export default async function Home() {
  // Home shows the featured set; the full list lives on /projects.
  const projects = (await getProjects()).slice(0, 5);

  return (
    <>
      <Intro />
      <main id="main">
        <Hero />
        <About />
        <Skills />
        <Projects items={projects} />
        <Experience />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
