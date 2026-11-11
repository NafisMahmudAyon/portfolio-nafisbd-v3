import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { Reveal } from "@/components/motion/Reveal";
import { experience, resumeCv, site } from "@/data/content";
import { BLUR_DATA_URL } from "@/lib/utils";

export const metadata: Metadata = {
  title: `Resume — ${resumeCv.name} (${resumeCv.role})`,
  description: resumeCv.careerObjective,
  alternates: { canonical: "/resume" },
  openGraph: {
    title: `Resume — ${resumeCv.name} | ${resumeCv.role}`,
    description: resumeCv.careerObjective,
    url: `${site.url}/resume`,
    type: "profile",
    images: [
      {
        url: `${site.url}/resume/opengraph-image`,
        width: 1200,
        height: 630,
        alt: `Resume — ${resumeCv.name} | ${resumeCv.role}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `Resume — ${resumeCv.name} | ${resumeCv.role}`,
    description: resumeCv.careerObjective,
    images: [`${site.url}/resume/opengraph-image`],
  },
};

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="border-b border-line pb-2.5 text-lg font-semibold tracking-tight text-fg sm:text-xl">
      {children}
    </h2>
  );
}

export default function ResumePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    mainEntity: {
      "@type": "Person",
      name: resumeCv.name,
      jobTitle: resumeCv.role,
      email: resumeCv.email,
      telephone: resumeCv.phone,
      url: site.url,
      image: `${site.url}${resumeCv.portrait}`,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Rangpur",
        addressCountry: "Bangladesh",
      },
      sameAs: resumeCv.links.map((l) => l.href),
    },
  };

  return (
    <PageShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="container-x pb-24 md:pb-32">
        {/* Top Action Bar: Back link + Download PDF & Open PDF buttons */}
        <Reveal className="mx-auto mb-8 flex max-w-[58rem] flex-wrap items-center justify-between gap-4">
          <Link
            href="/"
            className="eyebrow inline-flex min-h-11 items-center transition-colors hover:text-accent"
          >
            ← Back home
          </Link>

          <div className="flex flex-wrap items-center gap-3" data-no-print>
            <a
              href={resumeCv.pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-surface/60 px-5 py-2.5 text-xs font-mono uppercase tracking-wider text-fg transition-colors hover:border-accent hover:text-accent active:scale-95"
            >
              <span>Open PDF</span>
              <span aria-hidden="true">↗</span>
            </a>

            <a
              href={resumeCv.pdfUrl}
              download={resumeCv.pdfFilename}
              data-cursor="Download"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-6 py-2.5 text-sm font-medium text-accent-ink transition-transform hover:opacity-95 active:scale-95"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              <span>Download PDF</span>
            </a>
          </div>
        </Reveal>

        {/* Dark-Theme Web Resume Sheet (replicates Nafis_Mahmud_Ayon_CV_Frontend.pdf 1:1) */}
        <article
          aria-label={`${resumeCv.name} Resume`}
          className="mx-auto max-w-[58rem] rounded-3xl border border-line bg-surface/55 p-6 shadow-2xl backdrop-blur-sm sm:p-10 md:p-14"
        >
          {/* ── Header: Portrait + Name + Role + Contact & Social Links ── */}
          <header className="flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-7">
            <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-2xl border border-line bg-elevated sm:h-32 sm:w-32">
              <Image
                src={resumeCv.portrait}
                alt={resumeCv.name}
                fill
                priority
                sizes="128px"
                placeholder="blur"
                blurDataURL={BLUR_DATA_URL}
                className="object-cover object-top"
              />
            </div>

            <div className="min-w-0 flex-1">
              <h1 className="text-2xl font-semibold tracking-tight text-fg sm:text-3xl md:text-4xl">
                {resumeCv.name}
              </h1>
              <p className="mt-1 text-base text-muted sm:text-lg">{resumeCv.role}</p>

              {/* Contact row 1: Email · Phone · Location */}
              <div className="mt-3.5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted sm:text-sm">
                <a
                  href={`mailto:${resumeCv.email}`}
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-accent"
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="shrink-0 text-muted"
                  >
                    <rect width="20" height="16" x="2" y="4" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                  <span>{resumeCv.email}</span>
                </a>

                <a
                  href={`tel:${resumeCv.phone}`}
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-accent"
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="shrink-0 text-muted"
                  >
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                  <span>{resumeCv.phone}</span>
                </a>

                <span className="inline-flex items-center gap-1.5">
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="shrink-0 text-muted"
                  >
                    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  <span>{resumeCv.location}</span>
                </span>
              </div>

              {/* Contact row 2: GitHub · LinkedIn · Portfolio */}
              <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm">
                {resumeCv.links.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-fg underline decoration-line underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
                  >
                    {link.icon === "github" && (
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                        className="shrink-0 text-muted"
                      >
                        <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
                        <path d="M9 18c-4.51 2-5-2-7-2" />
                      </svg>
                    )}
                    {link.icon === "linkedin" && (
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                        className="shrink-0 text-muted"
                      >
                        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                        <rect width="4" height="12" x="2" y="9" />
                        <circle cx="4" cy="4" r="2" />
                      </svg>
                    )}
                    {link.icon === "globe" && (
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                        className="shrink-0 text-muted"
                      >
                        <circle cx="12" cy="12" r="10" />
                        <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
                        <path d="M2 12h20" />
                      </svg>
                    )}
                    <span>{link.label}</span>
                  </a>
                ))}
              </div>
            </div>
          </header>

          {/* ── Career Objective ── */}
          <section aria-label="Career Objective" className="mt-10">
            <SectionTitle>Career Objective</SectionTitle>
            <p className="mt-4 text-sm leading-[1.75] text-muted sm:text-base text-pretty">
              {resumeCv.careerObjective}
            </p>
          </section>

          {/* ── Work Experience ── */}
          <section aria-label="Work Experience" className="mt-10">
            <SectionTitle>Work Experience</SectionTitle>
            <div className="mt-5 flex flex-col gap-7">
              {experience.items.map((role) => (
                <div key={role.title + role.period} className="flex flex-col">
                  <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline sm:gap-4">
                    <h3 className="text-base font-semibold text-fg sm:text-lg">
                      {role.title}
                    </h3>
                    <span className="shrink-0 font-mono text-xs text-muted sm:text-sm">
                      {role.period.replace(" - ", " – ")}
                    </span>
                  </div>

                  <p className="mt-0.5 text-sm text-muted">
                    <a
                      href={role.companyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-fg/90 transition-colors hover:text-accent"
                    >
                      {role.company}
                    </a>
                    {role.employmentType ? ` · ${role.employmentType}` : ""}
                  </p>
                  <p className="text-xs text-muted sm:text-sm">{role.location}</p>

                  {role.bullets && role.bullets.length > 0 ? (
                    <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-muted marker:text-accent">
                      {role.bullets.map((bullet, idx) => (
                        <li key={idx} className="text-pretty">
                          {bullet}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2.5 text-sm leading-relaxed text-muted text-pretty">
                      {role.summary}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* ── Education ── */}
          <section aria-label="Education" className="mt-10">
            <SectionTitle>Education</SectionTitle>
            <div className="mt-5 flex flex-col gap-6">
              {resumeCv.education.map((edu) => (
                <div key={edu.degree} className="flex flex-col">
                  <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline sm:gap-4">
                    <h3 className="text-base font-semibold text-fg sm:text-lg">
                      {edu.degree}
                    </h3>
                    <span className="shrink-0 font-mono text-xs text-muted sm:text-sm">
                      {edu.year}
                    </span>
                  </div>
                  <p className="mt-0.5 text-sm text-muted">{edu.institution}</p>
                  <p className="text-sm text-muted">{edu.result}</p>
                </div>
              ))}
            </div>
          </section>

          {/* ── Skills (3-column bullet grid matching PDF) ── */}
          <section aria-label="Skills" className="mt-10">
            <SectionTitle>Skills</SectionTitle>
            <ul className="mt-4 grid list-disc grid-cols-1 gap-x-8 gap-y-2.5 pl-5 text-sm text-muted marker:text-accent sm:grid-cols-2 md:grid-cols-3">
              {resumeCv.skills.map((skill) => (
                <li key={skill} className="text-fg/90">
                  {skill}
                </li>
              ))}
            </ul>
          </section>

          {/* ── Training & Certification ── */}
          <section aria-label="Training and Certification" className="mt-10">
            <SectionTitle>Training &amp; Certification</SectionTitle>
            <div className="mt-5 flex flex-col gap-6">
              {resumeCv.training.map((item) => (
                <div key={item.title} className="flex flex-col">
                  <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline sm:gap-4">
                    <h3 className="text-base font-semibold text-fg sm:text-lg">
                      {item.title}
                    </h3>
                    <span className="shrink-0 font-mono text-xs text-muted sm:text-sm">
                      {item.period}
                    </span>
                  </div>
                  <p className="mt-0.5 text-sm text-muted">{item.organization}</p>
                  <p className="text-sm text-muted">Topics: {item.topics}</p>
                </div>
              ))}
            </div>
          </section>

          {/* ── Language ── */}
          <section aria-label="Language" className="mt-10">
            <SectionTitle>Language</SectionTitle>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-line/60 text-xs font-mono uppercase tracking-wider text-muted">
                    <th className="py-2.5 pr-4 font-normal" aria-label="Language" />
                    <th className="py-2.5 px-4 font-normal">Reading</th>
                    <th className="py-2.5 px-4 font-normal">Writing</th>
                    <th className="py-2.5 pl-4 font-normal">Speaking</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/40">
                  {resumeCv.languages.map((lang) => (
                    <tr key={lang.name}>
                      <td className="py-3 pr-4 font-semibold text-fg">{lang.name}</td>
                      <td className="py-3 px-4 text-muted">{lang.reading}</td>
                      <td className="py-3 px-4 text-muted">{lang.writing}</td>
                      <td className="py-3 pl-4 text-muted">{lang.speaking}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* ── Personal Information ── */}
          <section aria-label="Personal Information" className="mt-10">
            <SectionTitle>Personal Information</SectionTitle>
            <dl className="mt-4 grid grid-cols-1 gap-y-2.5 text-sm sm:grid-cols-[220px_1fr] sm:gap-x-6">
              {resumeCv.personalInfo.map((row) => (
                <div
                  key={row.label}
                  className="grid grid-cols-[150px_1fr] gap-3 sm:contents"
                >
                  <dt className="text-muted">{row.label}</dt>
                  <dd className="font-medium text-fg">{row.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          {/* ── References ── */}
          <section aria-label="References" className="mt-10">
            <SectionTitle>References</SectionTitle>
            <div className="mt-4 flex flex-col gap-4">
              {resumeCv.references.map((ref) => (
                <div key={ref.name} className="text-sm leading-relaxed text-muted">
                  <p className="text-base font-semibold text-fg">{ref.name}</p>
                  <p>{ref.role}</p>
                  <p>{ref.company}</p>
                  <p>
                    Mobile ·{" "}
                    <a
                      href={`tel:${ref.mobile}`}
                      className="text-fg/90 transition-colors hover:text-accent"
                    >
                      {ref.mobile}
                    </a>
                  </p>
                  <p>
                    Email ·{" "}
                    <a
                      href={`mailto:${ref.email}`}
                      className="text-fg/90 transition-colors hover:text-accent"
                    >
                      {ref.email}
                    </a>
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* ── Declaration ── */}
          <section aria-label="Declaration" className="mt-10">
            <SectionTitle>Declaration</SectionTitle>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              {resumeCv.declaration.statement}
            </p>

            <div className="mt-6 inline-flex flex-col">
              {/* Handwritten signature vector matching Page 3 of the PDF */}
              <div className="w-40 border-b border-fg/70 pb-1.5">
                <svg
                  viewBox="0 0 210 68"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-label={`${resumeCv.declaration.signatory} signature`}
                  className="h-12 w-auto text-fg"
                >
                  <path
                    d="M18 46C10 26 28 8 62 8C96 8 124 24 134 44M44 58L66 18L78 54M46 42H84M86 38C92 38 94 56 100 56C106 56 112 36 114 36C116 36 114 62 104 64C94 66 96 50 118 42C126 38 130 54 136 54C142 54 146 38 152 38C158 38 156 54 162 54C168 54 174 36 182 38C188 40 186 54 192 52"
                    stroke="currentColor"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <p className="mt-2 text-base font-semibold text-fg">
                {resumeCv.declaration.signatory}
              </p>
              <p className="text-xs text-muted sm:text-sm">
                Date: {resumeCv.declaration.date}
              </p>
            </div>
          </section>
        </article>

        {/* Bottom CTA Bar */}
        <Reveal className="mx-auto mt-10 flex max-w-[58rem] flex-wrap items-center justify-between gap-4 border-t hairline pt-8" data-no-print>
          <p className="text-sm text-muted">
            Need an offline copy for your team or ATS?
          </p>
          <a
            href={resumeCv.pdfUrl}
            download={resumeCv.pdfFilename}
            data-cursor="Download"
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-medium text-accent-ink transition-transform hover:opacity-95 active:scale-95"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            <span>Download Resume (PDF)</span>
          </a>
        </Reveal>
      </div>
    </PageShell>
  );
}

