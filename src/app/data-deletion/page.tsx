import type { Metadata } from "next";
import { LegalLayout, type LegalTocItem } from "@/components/sections/LegalLayout";

export const metadata: Metadata = {
  title: "User Data Deletion Instructions | Nafis Mahmud Ayon",
  description:
    "Instructions for Facebook users to request deletion of their data associated with the NafisBD Bot application.",
  alternates: {
    canonical: "/data-deletion",
  },
  openGraph: {
    title: "User Data Deletion Instructions | Nafis Mahmud Ayon",
    description:
      "Instructions for Facebook users to request deletion of their data associated with the NafisBD Bot application.",
    url: "https://portfolio.nafisbd.com/data-deletion",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "User Data Deletion Instructions | Nafis Mahmud Ayon",
    description:
      "Instructions for Facebook users to request deletion of their data associated with the NafisBD Bot application.",
  },
};

const TOC: LegalTocItem[] = [
  { id: "request-full-deletion", label: "1. How to Request Full Deletion of Your Data" },
  { id: "remove-via-facebook", label: "2. How to Remove the App via Facebook Settings" },
  { id: "data-controller", label: "3. Data Controller & Support" },
];

export default function DataDeletionPage() {
  return (
    <LegalLayout
      title="Data Deletion Instructions"
      lastUpdated="Meta Platform User Data Deletion Policy"
      toc={TOC}
    >
      <p>
        The <strong>NafisBD Bot</strong> application (App ID: <code>1772730257342658</code>)
        respects user privacy and complies with Meta&apos;s Platform Data Deletion requirements. We
        do not store sensitive personal information or track personal profiles across the web.
      </p>

      <section aria-labelledby="request-full-deletion">
        <h2 id="request-full-deletion">How to Request Full Deletion of Your Data</h2>
        <p>
          If you have interacted with our Facebook Page (<strong>Nafisbd</strong>) and would like
          any records of your comments, response logs, or Messenger interactions removed from our
          server databases, follow these simple steps:
        </p>

        <ol>
          <li>
            <strong>Send an Email Request:</strong> Send an email to{" "}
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
            <strong>Provide Your Identifier:</strong> Mention your Facebook Profile Name or the link
            to your comment so we can locate your record in our database.
          </li>
          <li>
            <strong>Permanent Deletion within 48 Hours:</strong> Our team will delete all
            corresponding entries (comment IDs, reply records, and timestamps) from MongoDB within{" "}
            <strong>48 hours</strong> and send you a confirmation email with a confirmation code.
          </li>
        </ol>
      </section>

      <section aria-labelledby="remove-via-facebook">
        <h2 id="remove-via-facebook">How to Remove the App via Your Facebook Settings</h2>
        <ol>
          <li>Log in to your Facebook account.</li>
          <li>
            Go to <strong>Settings &amp; Privacy</strong> &gt; <strong>Settings</strong>.
          </li>
          <li>
            Scroll down to <strong>Apps and Websites</strong>.
          </li>
          <li>
            Find <strong>NafisBD Bot</strong> in the list.
          </li>
          <li>
            Click the <strong>Remove</strong> button next to the app name.
          </li>
        </ol>
      </section>

      <section aria-labelledby="data-controller">
        <h2 id="data-controller">Data Controller &amp; Support</h2>
        <div className="rounded-2xl border border-line bg-surface p-5 text-sm">
          <p>
            <strong>Data Controller:</strong> Nafis Mahmud Ayon | Portfolio:{" "}
            <a href="https://portfolio.nafisbd.com">https://portfolio.nafisbd.com</a>
          </p>
          <p className="mt-1.5">
            <strong>Support Email:</strong>{" "}
            <a href="mailto:nafismahmud0@gmail.com">nafismahmud0@gmail.com</a>
          </p>
        </div>
      </section>
    </LegalLayout>
  );
}

