import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { PageHero } from "@/components/ui/PageHero";
import { ProjectsGridClient } from "@/components/sections/ProjectsGridClient";
import { getProjects } from "@/lib/data";
import { projects, site } from "@/data/content";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: `Projects | ${site.name}`,
  description:
    "Explore web applications, WordPress Gutenberg block libraries, React UI systems, and frontend projects built by Nafis Mahmud Ayon.",
  keywords: [
    "Nafis Mahmud Ayon Projects",
    "React Component Library",
    "Aspect UI",
    "ComboBlocks",
    "WordPress Gutenberg Blocks",
    "Next.js Projects",
    "Frontend Portfolio",
  ],
  alternates: { canonical: "/projects" },
  openGraph: {
    title: `Projects | ${site.name}`,
    description:
      "Explore web applications, WordPress Gutenberg block libraries, React UI systems, and frontend projects built by Nafis Mahmud Ayon.",
    url: `${site.url}/projects`,
    siteName: `${site.name} Portfolio`,
    type: "website",
    images: [
      {
        url: `${site.url}/projects/opengraph-image`,
        width: 1200,
        height: 630,
        alt: `${site.name} Selected Works & Projects`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `Projects | ${site.name}`,
    description:
      "Explore web applications, WordPress Gutenberg block libraries, React UI systems, and frontend projects built by Nafis Mahmud Ayon.",
    images: [`${site.url}/projects/opengraph-image`],
  },
};

export default async function ProjectsPage() {
  const allProjects = await getProjects();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${site.url}/projects#collection`,
        name: `Projects | ${site.name}`,
        description:
          "Explore web applications, WordPress Gutenberg block libraries, React UI systems, and frontend projects built by Nafis Mahmud Ayon.",
        url: `${site.url}/projects`,
        author: {
          "@id": `${site.url}/#person`,
        },
        hasPart: allProjects.map((p) => ({
          "@type": "CreativeWork",
          name: p.title,
          description: p.description,
          url: `${site.url}/projects/${p.slug}`,
          sameAs: p.live,
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: site.url,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Projects",
            item: `${site.url}/projects`,
          },
        ],
      },
    ],
  };

  return (
    <PageShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PageHero
        eyebrow={projects.eyebrow}
        title={projects.title}
        back={{ label: "Back home", href: "/" }}
      />
      <ProjectsGridClient items={allProjects} />
    </PageShell>
  );
}

