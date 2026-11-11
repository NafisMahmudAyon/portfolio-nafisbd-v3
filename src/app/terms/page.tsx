import type { Metadata } from "next";
import { LegalLayout, type LegalTocItem } from "@/components/sections/LegalLayout";

export const metadata: Metadata = {
  title: "Terms of Service | Nafis Mahmud Ayon (NafisBD)",
  description:
    "Terms of Service governing the use of Nafis Mahmud Ayon portfolio, services, and NafisBD Bot automated Facebook applications.",
  alternates: {
    canonical: "/terms",
  },
  openGraph: {
    title: "Terms of Service | Nafis Mahmud Ayon (NafisBD)",
    description:
      "Terms of Service governing the use of Nafis Mahmud Ayon portfolio, services, and NafisBD Bot automated Facebook applications.",
    url: "https://portfolio.nafisbd.com/terms",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Terms of Service | Nafis Mahmud Ayon (NafisBD)",
    description:
      "Terms of Service governing the use of Nafis Mahmud Ayon portfolio, services, and NafisBD Bot automated Facebook applications.",
  },
};

const TOC: LegalTocItem[] = [
  { id: "acceptance-of-terms", label: "1. Acceptance of Terms" },
  { id: "description-of-services", label: "2. Description of Services & Automated Bot" },
  { id: "acceptable-use", label: "3. Acceptable Use" },
  { id: "intellectual-property", label: "4. Intellectual Property" },
  { id: "limitation-of-liability", label: "5. Limitation of Liability" },
  { id: "contact-inquiries", label: "6. Contact & Inquiries" },
];

export default function TermsOfServicePage() {
  return (
    <LegalLayout title="Terms of Service" lastUpdated="October 11, 2026" toc={TOC}>
      <p>
        These Terms of Service (&quot;Terms&quot;) govern your access to and use of the website{" "}
        <a href="https://portfolio.nafisbd.com">https://portfolio.nafisbd.com</a>, our web development consulting
        services, and our automated social integrations, including the <strong>NafisBD Bot</strong>{" "}
        Facebook application.
      </p>

      <section aria-labelledby="acceptance-of-terms">
        <h2 id="acceptance-of-terms">1. Acceptance of Terms</h2>
        <p>
          By accessing our website, subscribing to our technical tutorials, or interacting with our
          Facebook Page (<strong>Nafisbd</strong>), you agree to be bound by these Terms and all
          applicable local, national, and international laws. If you do not agree with any of these
          terms, you are prohibited from using or accessing this site.
        </p>
      </section>

      <section aria-labelledby="description-of-services">
        <h2 id="description-of-services">2. Description of Services &amp; Automated Bot</h2>
        <p>
          Nafis Mahmud Ayon provides software development portfolio content, open-source code
          libraries (such as Aspect UI), and automated customer response workflows via the{" "}
          <strong>NafisBD Bot</strong>.
        </p>
        <ul>
          <li>
            <strong>Automated Responses:</strong> The bot provides automated public comment replies
            and private messages on Facebook Messenger strictly to deliver requested technical
            articles, coding resources, and direct assistance.
          </li>
          <li>
            <strong>One-Shot Messaging:</strong> Automated direct messages comply strictly with
            Meta&apos;s Private Replies policy and will only send one introductory response per user
            comment.
          </li>
        </ul>
      </section>

      <section aria-labelledby="acceptable-use">
        <h2 id="acceptable-use">3. Acceptable Use</h2>
        <p>You agree not to:</p>
        <ul>
          <li>
            Post unlawful, abusive, harassing, defamatory, or harmful comments on our pages.
          </li>
          <li>
            Attempt to reverse-engineer, exploit, or disrupt our web services, API endpoints, or
            webhooks.
          </li>
          <li>
            Use automated scripts to spam or scrape our forms, chatbot, or Facebook pages.
          </li>
        </ul>
      </section>

      <section aria-labelledby="intellectual-property">
        <h2 id="intellectual-property">4. Intellectual Property</h2>
        <p>
          All website designs, code snippets, branding, and technical content published by Nafis
          Mahmud Ayon are protected by applicable intellectual property and copyright laws.
          Open-source repositories (such as Aspect UI) are governed by their respective open-source
          licenses (MIT).
        </p>
      </section>

      <section aria-labelledby="limitation-of-liability">
        <h2 id="limitation-of-liability">5. Limitation of Liability</h2>
        <p>
          The materials and automated responses are provided on an &quot;as is&quot; basis. In no
          event shall Nafis Mahmud Ayon or affiliated platforms be liable for any damages arising
          out of the use or inability to use the materials, code tutorials, or third-party platform
          interruptions.
        </p>
      </section>

      <section aria-labelledby="contact-inquiries">
        <h2 id="contact-inquiries">6. Contact &amp; Inquiries</h2>
        <p>
          If you have any questions regarding these Terms of Service, please reach out directly:
        </p>
        <div className="rounded-2xl border border-line bg-surface p-5 text-sm">
          <p>
            <strong>Contact Email:</strong>{" "}
            <a href="mailto:nafismahmud0@gmail.com">nafismahmud0@gmail.com</a>
          </p>
          <p className="mt-1.5">
            <strong>Website:</strong> <a href="https://portfolio.nafisbd.com">https://portfolio.nafisbd.com</a>
          </p>
        </div>
      </section>
    </LegalLayout>
  );
}

