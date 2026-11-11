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
 * `/llms-full.txt` — Extended machine-readable knowledge corpus for AI crawlers and LLMs.
 * Contains complete resume details, full project case studies (features, challenges, lessons, stack),
 * and full blog articles in one fast static/ISR Markdown response.
 */
export async function GET() {
  const [projects, posts] = await Promise.all([getProjects(), getPosts()]);

  const projectsDetailed = projects
    .map((p, idx) => {
      const lines = [
        `### ${idx + 1}. ${p.title}`,
        `- **Case Study URL**: ${site.url}/projects/${p.slug}`,
        `- **Live URL**: ${p.live}`,
        ...(p.github ? [`- **GitHub**: ${p.github}`] : []),
        ...(p.role ? [`- **Role**: ${p.role}`] : []),
        ...(p.year ? [`- **Timeline**: ${p.year}`] : []),
        ...(p.status ? [`- **Status**: ${p.status}`] : []),
        `- **Technologies**: ${(p.stack ?? p.tags).join(", ")}`,
        `- **Summary**: ${p.description}`,
      ];

      if (p.body && p.body.length > 0) {
        lines.push("", ...p.body);
      }

      if (p.features && p.features.length > 0) {
        lines.push(
          "",
          "**Key Features:**",
          ...p.features.map((f) => `- *${f.title}*: ${f.desc}`),
        );
      }

      if (p.challenges) {
        lines.push("", `**Challenges:** ${p.challenges}`);
      }

      if (p.lessons) {
        lines.push("", `**Lessons Learned:** ${p.lessons}`);
      }

      return lines.join("\n");
    })
    .join("\n\n---\n\n");

  const postsDetailed =
    posts.length > 0
      ? posts
          .map((post, idx) =>
            [
              `### ${idx + 1}. ${post.title}`,
              `- **URL**: ${site.url}/blog/${post.slug}`,
              `- **Category**: ${post.category ?? "Tech Blog"}`,
              `- **Tags**: ${post.tags.join(", ")}`,
              `- **Published**: ${post.publishedAt}`,
              `- **Reading Time**: ${post.readingTime} min read`,
              `- **Excerpt**: ${post.excerpt}`,
              "",
              post.content,
            ].join("\n"),
          )
          .join("\n\n---\n\n")
      : "No published blog posts available.";

  const educationDetailed = resumeCv.education
    .map((e) => `- **${e.degree}** — ${e.institution} (${e.year}, ${e.result})`)
    .join("\n");

  const trainingDetailed = resumeCv.training
    .map((t) => `- **${t.title}** — ${t.organization} (${t.period}) | Topics: ${t.topics}`)
    .join("\n");

  const body = `# ${site.name} (${site.brand}) — Full Portfolio & Technical Knowledge Base

> ${hero.tagline}

## 1. Biography & Career Objective
${resumeCv.careerObjective}

${about.paragraphs.join("\n\n")}

## 2. Contact & Official Links
- **Full Name**: ${site.name}
- **Brand**: ${site.brand}
- **Location**: ${resumeCv.location}
- **Canonical Website**: ${site.url}
- **Email**: ${site.email}
- **Phone**: ${site.phone}
- **Web Resume**: ${site.url}${site.resume}
- **PDF Resume**: ${site.url}${site.resumePdf}
${socials.map((s) => `- **${s.label}**: ${s.href}`).join("\n")}

## 3. Technical Skills & Tooling
${skills.groups.map((g) => `- **${g.name}**: ${g.items.join(", ")}`).join("\n")}
- **Core Competencies**: ${resumeCv.skills.join(", ")}

## 4. Work Experience
${experience.items
  .map(
    (role) =>
      `### ${role.title} — ${role.company} (${role.period})\n- **Location**: ${role.location}\n- **Company Website**: ${role.companyUrl}\n- **Stack**: ${role.stack.join(", ")}\n- **Summary**: ${role.summary}`,
  )
  .join("\n\n")}

## 5. Education & Certifications
### Academic Education
${educationDetailed}

### Professional Training
${trainingDetailed}

## 6. Complete Project Case Studies (${projects.length})
${projectsDetailed}

## 7. Published Technical Blog Articles (${posts.length})
${postsDetailed}
`;

  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
