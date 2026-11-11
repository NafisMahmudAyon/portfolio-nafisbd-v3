import {
  about,
  experience,
  hero,
  resumeCv,
  site,
  skills,
  socials,
} from "@/data/content";
import { getPosts, getProjects } from "@/lib/data";

export const revalidate = 3600;

/**
 * `/llms.txt` — Standard LLM discovery file (https://llmstxt.org)
 * Provides a clean, structured Markdown index of Nafis Mahmud Ayon's portfolio,
 * resume, skills, work experience, all 10 projects, and all published blog articles
 * so AI search engines and assistants (ChatGPT, Claude, Perplexity, Gemini)
 * can index and cite the site accurately.
 */
export async function GET() {
  const [projects, posts] = await Promise.all([getProjects(), getPosts()]);

  const skillSummary = skills.groups
    .map((g) => `- **${g.name}**: ${g.items.join(", ")}`)
    .join("\n");

  const experienceSummary = experience.items
    .map(
      (role) =>
        `- **${role.title}** at [${role.company}](${role.companyUrl}) (${role.period}, ${role.location}): ${role.summary}`,
    )
    .join("\n");

  const educationSummary = resumeCv.education
    .map((edu) => `- **${edu.degree}** — ${edu.institution} (${edu.year}, ${edu.result})`)
    .join("\n");

  const projectLinks = projects
    .map(
      (p) =>
        `- [${p.title}](${site.url}/projects/${p.slug}): ${p.description} (Live: ${p.live})`,
    )
    .join("\n");

  const postLinks =
    posts.length > 0
      ? posts
          .map(
            (post) =>
              `- [${post.title}](${site.url}/blog/${post.slug}) (${post.readingTime} min read, ${post.category ?? "Tech Blog"}): ${post.excerpt}`,
          )
          .join("\n")
      : `- [Tech Blog Index](${site.url}/blog): Daily developer tutorials and articles.`;

  const socialLinks = socials
    .map((s) => `- [${s.label}](${s.href})`)
    .join("\n");

  const body = `# ${site.name} (${site.brand})

> ${hero.tagline}

${about.paragraphs.join("\n\n")}

## Key Facts & Contact
- **Name**: ${site.name}
- **Brand**: ${site.brand}
- **Role**: Frontend & Full-Stack Web Developer (React, Next.js, TypeScript, WordPress/Gutenberg)
- **Location**: ${resumeCv.location}
- **Website**: ${site.url}
- **Email**: ${site.email}
- **Phone / WhatsApp**: ${site.phone}
- **Resume (Web)**: ${site.url}${site.resume}
- **Resume (PDF)**: ${site.url}${site.resumePdf}
- **Full AI Context Corpus**: ${site.url}/llms-full.txt
- **RSS Feed**: ${site.url}/feed.xml
- **Sitemap**: ${site.url}/sitemap.xml

## Core Pages
- [Home](${site.url}/): Overview, featured work, skills, experience, and contact.
- [Projects Index](${site.url}/projects): Complete portfolio of ${projects.length} web applications, UI libraries, and WordPress plugins.
- [Resume / CV](${site.url}/resume): Interactive dark-theme web resume and downloadable PDF CV.
- [Tech Blog](${site.url}/blog): Technical tutorials and engineering articles on React, Next.js, TypeScript, AI, and web standards.
- [Full LLM Context](${site.url}/llms-full.txt): Detailed project case studies, full resume data, and complete blog articles in a single Markdown document.
- [Privacy Policy](${site.url}/privacy-policy): Data privacy and Meta/Facebook bot compliance policy.
- [Terms of Service](${site.url}/terms): Terms governing the portfolio and automated services.

## Technical Skills
${skillSummary}

## Professional Experience
${experienceSummary}

## Education
${educationSummary}

## Portfolio Projects (${projects.length})
${projectLinks}

## Published Tech Blog Articles (${posts.length})
${postLinks}

## Social Profiles
${socialLinks}
`;

  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
