import type { Metadata } from "next";
import { LegalLayout, type LegalTocItem } from "@/components/sections/LegalLayout";

export const metadata: Metadata = {
  title: "Privacy Policy | Nafis Mahmud Ayon (NafisBD)",
  description:
    "Privacy Policy and Data Protection guidelines for Nafis Mahmud Ayon portfolio, services, and NafisBD Bot automated Facebook applications.",
  alternates: {
    canonical: "/privacy-policy",
  },
  openGraph: {
    title: "Privacy Policy | Nafis Mahmud Ayon (NafisBD)",
    description:
      "Privacy Policy and Data Protection guidelines for Nafis Mahmud Ayon portfolio, services, and NafisBD Bot automated Facebook applications.",
    url: "https://portfolio.nafisbd.com/privacy-policy",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Privacy Policy | Nafis Mahmud Ayon (NafisBD)",
    description:
      "Privacy Policy and Data Protection guidelines for Nafis Mahmud Ayon portfolio, services, and NafisBD Bot automated Facebook applications.",
  },
};

const TOC: LegalTocItem[] = [
  { id: "information-we-collect", label: "1. Information We Collect" },
  { id: "how-we-use-your-information", label: "2. How We Use Your Information" },
  { id: "data-sharing-third-party-services", label: "3. Data Sharing & Third-Party Services" },
  { id: "data-deletion", label: "4. User Data Deletion Instructions (Meta Compliant)" },
  { id: "security-retention", label: "5. Security & Retention" },
  { id: "contact-information", label: "6. Contact Information" },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalLayout title="Privacy Policy" lastUpdated="October 11, 2026" toc={TOC}>
      <p>
        Welcome to <strong>Nafis Mahmud Ayon</strong> (&quot;NafisBD&quot;, &quot;we&quot;,
        &quot;us&quot;, or &quot;our&quot;), accessible from{" "}
        <a href="https://portfolio.nafisbd.com">https://portfolio.nafisbd.com</a>. This Privacy Policy outlines how our
        website and automated social integrations, including the <strong>NafisBD Bot</strong>{" "}
        Facebook application (App ID: 1772730257342658), collect, use, and protect your information.
      </p>

      <section aria-labelledby="information-we-collect">
        <h2 id="information-we-collect">1. Information We Collect</h2>
        <p>
          When you interact with our website or our official Facebook Page (
          <strong>Nafisbd</strong>), we may process the following minimal data:
        </p>
        <ul>
          <li>
            <strong>Public Facebook Comments &amp; Metadata:</strong> When you leave a public
            comment on a post on our Facebook Page, we receive the public comment text, public
            Facebook user name, comment ID, and post ID via Meta Graph API Webhooks.
          </li>
          <li>
            <strong>Contact Inquiries:</strong> Information you voluntarily provide through our
            contact or hire forms (e.g., your name, email address, and project message).
          </li>
          <li>
            <strong>Website Analytics:</strong> Standard technical information such as browser type,
            device information, and pages visited, used strictly to optimize site performance and
            security.
          </li>
        </ul>
      </section>

      <section aria-labelledby="how-we-use-your-information">
        <h2 id="how-we-use-your-information">2. How We Use Your Information</h2>
        <p>We use the processed information solely for the following legitimate purposes:</p>
        <ul>
          <li>
            <strong>Automated Real-Time Inquiries:</strong> Generating relevant, contextual public
            comment replies and one-time private replies (DMs) using Google Gemini AI to share
            requested tutorial links, article code, and answers.
          </li>
          <li>
            <strong>Anti-Spam &amp; Duplicate Prevention:</strong> Storing comment IDs in our
            MongoDB database to ensure each comment is replied to only once and to prevent spam
            loops.
          </li>
          <li>
            <strong>Customer Support:</strong> Responding directly to your client inquiries and
            project collaboration requests.
          </li>
        </ul>
      </section>

      <section aria-labelledby="data-sharing-third-party-services">
        <h2 id="data-sharing-third-party-services">3. Data Sharing &amp; Third-Party Services</h2>
        <p>
          We <strong>do not sell, rent, or trade</strong> your personal information to third
          parties. Data is processed through secure, industry-standard infrastructure:
        </p>
        <ul>
          <li>
            <strong>Meta Platforms, Inc. (Facebook Graph API):</strong> Used strictly in compliance
            with Meta&apos;s Platform Terms and Developer Policies.
          </li>
          <li>
            <strong>Google Gemini AI:</strong> Used to generate contextual, natural responses for
            tech questions and blog automation.
          </li>
          <li>
            <strong>Cloudflare R2:</strong> Used as our content delivery network (CDN) for storing
            public media assets and cover images.
          </li>
          <li>
            <strong>MongoDB Atlas:</strong> Used for secure, encrypted cloud data storage.
          </li>
        </ul>
      </section>

      <section
        id="data-deletion"
        aria-labelledby="data-deletion-heading"
        className="rounded-2xl border border-line bg-surface p-6 md:p-8"
      >
        <h2 id="data-deletion-heading" className="!mt-0 !border-t-0 !pt-0">
          4. User Data Deletion Instructions (Meta Compliant)
        </h2>
        <p>
          In accordance with Meta Developer Policies and General Data Protection Regulations (GDPR),
          users have the right to request the deletion of any data associated with their
          interactions.
        </p>
        <p>
          <strong>How to request data deletion:</strong>
        </p>
        <ol>
          <li>
            Send an email to{" "}
            <a href="mailto:nafismahmud0@gmail.com">
              <code>nafismahmud0@gmail.com</code>
            </a>{" "}
            or{" "}
            <a href="mailto:nafismahmudayon@gmail.com">
              <code>nafismahmudayon@gmail.com</code>
            </a>{" "}
            with the subject line: <strong>&quot;Facebook Data Deletion Request&quot;</strong>.
          </li>
          <li>
            Include your Facebook Profile Name or the URL of the comment you wish to have removed.
          </li>
          <li>
            Our administrative system will permanently purge your comment record, sender ID, and
            associated response logs from our database within <strong>48 hours</strong> of receipt
            and send you a confirmation.
          </li>
        </ol>
        <p className="text-sm text-muted">
          Alternatively, you can remove the <strong>NafisBD Bot</strong> permissions at any time by
          going to your Facebook Profile &gt; Settings &amp; Privacy &gt; Settings &gt; Apps and
          Websites &gt; Select &quot;NafisBD Bot&quot; &gt; Click &quot;Remove&quot;.
        </p>
      </section>

      <section aria-labelledby="security-retention">
        <h2 id="security-retention">5. Security &amp; Retention</h2>
        <p>
          We apply robust security safeguards, including TLS 1.3 encryption, environment variable
          token isolation, and strict database access controls. Comment IDs and reply logs are
          retained only as long as necessary for audit and anti-spam verification.
        </p>
      </section>

      <section aria-labelledby="contact-information">
        <h2 id="contact-information">6. Contact Information</h2>
        <p>
          If you have any questions, concerns, or requests regarding this Privacy Policy or your
          data, please contact:
        </p>
        <div className="rounded-2xl border border-line bg-surface p-5 text-sm">
          <p>
            <strong>Name:</strong> Nafis Mahmud Ayon
          </p>
          <p className="mt-1.5">
            <strong>Email:</strong>{" "}
            <a href="mailto:nafismahmud0@gmail.com">nafismahmud0@gmail.com</a>
          </p>
          <p className="mt-1.5">
            <strong>Website:</strong> <a href="https://portfolio.nafisbd.com">https://portfolio.nafisbd.com</a>
          </p>
          <p className="mt-1.5">
            <strong>Location:</strong> Dhaka, Bangladesh
          </p>
        </div>
      </section>
    </LegalLayout>
  );
}

