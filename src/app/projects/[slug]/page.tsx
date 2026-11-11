import { ViewTransition } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/PageShell";
import { PageHero } from "@/components/ui/PageHero";
import { Chip } from "@/components/ui/Chip";
import { MarkdownBody } from "@/components/ui/MarkdownBody";
import { Reveal } from "@/components/motion/Reveal";
import { ProjectDetailMedia } from "@/components/sections/ProjectDetailMedia";
import { getProject, getProjects } from "@/lib/data";
import { projects, site } from "@/data/content";

export const revalidate = 3600;

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const all = await getProjects();
  return all.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) {
    return { title: `Project Not Found | ${site.name}` };
  }

  const title = `${project.title} | ${site.name}`;
  const keywords = Array.from(new Set([...project.tags, ...(project.stack ?? [])]));
  const ogImg = project.image || `${site.url}/projects/opengraph-image`;
  return {
    title,
    description: project.description,
    keywords,
    authors: [{ name: site.name, url: site.url }],
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: {
      title,
      description: project.description,
      url: `${site.url}/projects/${project.slug}`,
      siteName: `${site.name} Portfolio`,
      type: "article",
      images: [{ url: ogImg, width: 1200, height: 630, alt: project.title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: project.description,
      images: [ogImg],
    },
  };
}

export default async function ProjectDetailPage({ params }: Props) {
  const { slug } = await params;
  const [project, allProjects] = await Promise.all([
    getProject(slug),
    getProjects(),
  ]);

  if (!project) {
    notFound();
  }

  const currentIdx = allProjects.findIndex((p) => p.slug === project.slug);
  const nextProject =
    allProjects.length > 1
      ? allProjects[(Math.max(0, currentIdx) + 1) % allProjects.length]
      : null;

  // Body paragraphs beyond the short description already shown in PageHero.intro
  const distinctBodyParagraphs = (project.body ?? []).filter(
    (para) => para !== project.description,
  );

  // Strip redundant leading `# Project Title` heading when it duplicates `<PageHero>`'s H1
  const cleanedMarkdown = project.markdown
    ?.replace(/^\s*#\s+[^\r\n]+\r?\n+/, "")
    .trim();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CreativeWork",
        "@id": `${site.url}/projects/${project.slug}#project`,
        name: project.title,
        description: project.description,
        url: `${site.url}/projects/${project.slug}`,
        sameAs: project.github ? [project.live, project.github] : [project.live],
        image: project.image.startsWith("http")
          ? project.image
          : `${site.url}${project.image}`,
        keywords: [...project.tags, ...(project.stack ?? [])].join(", "),
        ...(project.year ? { dateCreated: project.year } : {}),
        author: {
          "@id": `${site.url}/#person`,
        },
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
          {
            "@type": "ListItem",
            position: 3,
            name: project.title,
            item: `${site.url}/projects/${project.slug}`,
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
        title={project.title}
        intro={project.description}
        back={{ label: "All projects", href: "/projects" }}
        transitionSlug={project.slug}
      />

      <div className="container-x border-t hairline pt-12 pb-20 md:pt-16 md:pb-28">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-12">
          {/* Cols 1-4: Sticky Meta Rail */}
          <aside aria-label="Project metadata" className="min-w-0 lg:col-span-4">
            <div className="flex flex-col gap-8 lg:sticky lg:top-28">
              <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
                <a
                  href={project.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="Visit"
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-medium text-accent-ink transition-transform active:scale-95 sm:w-auto lg:w-full"
                >
                  <span>Live Preview</span>
                  <span aria-hidden="true">↗</span>
                </a>

                {project.github && (
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-line bg-surface/60 px-6 py-3 text-sm font-medium text-fg transition-colors hover:border-accent hover:text-accent active:scale-95 sm:w-auto lg:w-full"
                  >
                    <span>GitHub Repository</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                )}
              </div>

              {(project.role || project.year || project.status || project.teamSize) && (
                <dl className="grid grid-cols-2 gap-x-6 gap-y-5 border-t hairline pt-6 text-sm lg:grid-cols-1">
                  {project.role && (
                    <div className="flex flex-col gap-1">
                      <dt className="eyebrow">Role</dt>
                      <dd className="text-fg">{project.role}</dd>
                    </div>
                  )}
                  {project.year && (
                    <div className="flex flex-col gap-1">
                      <dt className="eyebrow">Year</dt>
                      <dd className="font-mono text-fg">{project.year}</dd>
                    </div>
                  )}
                  {project.status && (
                    <div className="flex flex-col gap-1">
                      <dt className="eyebrow">Status</dt>
                      <dd className="text-fg">{project.status}</dd>
                    </div>
                  )}
                  {typeof project.teamSize === "number" && (
                    <div className="flex flex-col gap-1">
                      <dt className="eyebrow">Team Size</dt>
                      <dd className="font-mono text-fg">{project.teamSize}</dd>
                    </div>
                  )}
                </dl>
              )}

              {project.stack && project.stack.length > 0 && (
                <div className="border-t hairline pt-6">
                  <h2 className="eyebrow mb-3">Stack</h2>
                  <ul className="flex flex-wrap gap-2">
                    {project.stack.map((tech) => (
                      <Chip key={tech} as="li" mono>
                        {tech}
                      </Chip>
                    ))}
                  </ul>
                </div>
              )}

              {project.tags.length > 0 && (
                <div className="border-t hairline pt-6">
                  <h2 className="eyebrow mb-3">Tags</h2>
                  <ul className="flex flex-wrap gap-2">
                    {project.tags.map((tag) => (
                      <Chip key={tag} as="li" mono>
                        #{tag}
                      </Chip>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </aside>

          {/* Cols 5-12: Media & Case Study Body */}
          <div className="flex min-w-0 flex-col gap-14 lg:col-span-8">
            <ProjectDetailMedia
              slug={project.slug}
              title={project.title}
              image={project.image}
              fit={project.fit}
              mode={project.mode}
              gallery={project.gallery}
            />

            {distinctBodyParagraphs.length > 0 && !project.markdown && (
              <Reveal className="prose-site max-w-[68ch]">
                {distinctBodyParagraphs.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </Reveal>
            )}

            {project.features && project.features.length > 0 && (
              <Reveal className="border-t hairline pt-10">
                <h2 className="eyebrow mb-6">Key Features</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {project.features.map((f) => (
                    <div
                      key={f.title}
                      className="rounded-2xl border border-line bg-surface/40 p-5"
                    >
                      <h3 className="text-base font-medium text-fg">{f.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted text-pretty">
                        {f.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </Reveal>
            )}

            {cleanedMarkdown && (
              <Reveal className="border-t hairline pt-10">
                <MarkdownBody content={cleanedMarkdown} className="max-w-[68ch]" />
              </Reveal>
            )}

            {(project.challenges || project.lessons) && (
              <Reveal className="grid gap-6 border-t hairline pt-10 sm:grid-cols-2">
                {project.challenges && (
                  <div className="rounded-2xl border border-line bg-surface/40 p-6">
                    <h2 className="eyebrow mb-3">Challenges</h2>
                    <p className="text-sm leading-relaxed text-muted text-pretty">
                      {project.challenges}
                    </p>
                  </div>
                )}
                {project.lessons && (
                  <div className="rounded-2xl border border-line bg-surface/40 p-6">
                    <h2 className="eyebrow mb-3">Lessons Learned</h2>
                    <p className="text-sm leading-relaxed text-muted text-pretty">
                      {project.lessons}
                    </p>
                  </div>
                )}
              </Reveal>
            )}
          </div>
        </div>

        {/* Next Project block */}
        {nextProject && (
          <section aria-label="Next project" className="mt-24 border-t hairline pt-14 md:mt-32 md:pt-20">
            <Reveal>
              <p className="eyebrow mb-4">Next project</p>
              <Link
                href={`/projects/${nextProject.slug}`}
                data-cursor="Open"
                className="group flex flex-wrap items-center justify-between gap-6 py-2"
              >
                {nextProject.slug !== project.slug ? (
                  <ViewTransition
                    name={`project-title-${nextProject.slug}`}
                    share="project-title"
                    default="none"
                  >
                    <span className="inline-block w-fit text-[length:var(--text-h2)] font-medium leading-[1.06] tracking-[-0.035em] transition-colors group-hover:text-accent">
                      {nextProject.title}
                    </span>
                  </ViewTransition>
                ) : (
                  <span className="inline-block w-fit text-[length:var(--text-h2)] font-medium leading-[1.06] tracking-[-0.035em] transition-colors group-hover:text-accent">
                    {nextProject.title}
                  </span>
                )}
                <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full border border-line text-xl transition-all duration-500 ease-out-expo group-hover:border-accent group-hover:bg-accent group-hover:text-accent-ink">
                  →
                </span>
              </Link>
            </Reveal>
          </section>
        )}
      </div>
    </PageShell>
  );
}

