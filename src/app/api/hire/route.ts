import { NextRequest, NextResponse } from "next/server";
import { site } from "@/data/content";

interface HireRequestBody {
  name?: unknown;
  email?: unknown;
  brief?: unknown;
  message?: unknown;
  budget?: unknown;
  timeline?: unknown;
  original_question?: unknown;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function toCleanString(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLen);
}

export async function POST(req: NextRequest) {
  try {
    let body: HireRequestBody = {};
    try {
      body = (await req.json()) as HireRequestBody;
    } catch {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const name = toCleanString(body.name, 160);
    const email = toCleanString(body.email, 254);
    const brief =
      toCleanString(body.brief, 5000) || toCleanString(body.message, 5000);
    const budget = toCleanString(body.budget, 120);
    const timeline = toCleanString(body.timeline, 120);
    const originalQuestion = toCleanString(body.original_question, 1000);

    if (!name || !email || !brief) {
      return NextResponse.json(
        { error: "name, email and brief are required" },
        { status: 400 },
      );
    }

    if (!EMAIL_PATTERN.test(email)) {
      return NextResponse.json(
        { error: "Please provide a valid email address" },
        { status: 400 },
      );
    }

    const SMTP_HOST = process.env.SMTP_HOST;
    const SMTP_PORT = process.env.SMTP_PORT;
    const SMTP_USER = process.env.SMTP_USER;
    const SMTP_PASS = process.env.SMTP_PASS;
    const HIRE_EMAIL_RECIPIENT =
      process.env.HIRE_EMAIL_RECIPIENT ||
      process.env.NEXT_PUBLIC_OWNER_EMAIL ||
      site.email;

    const safeName = escapeHtml(name).replace(/[\r\n]+/g, " ");
    const safeEmail = escapeHtml(email);
    const safeBrief = escapeHtml(brief).replace(/\r?\n/g, "<br/>");
    const safeBudget = budget ? escapeHtml(budget) : "N/A";
    const safeTimeline = timeline ? escapeHtml(timeline) : "N/A";
    const safeQuestion = originalQuestion ? escapeHtml(originalQuestion) : "N/A";

    const subject = `New hiring inquiry from ${name.replace(/[\r\n]+/g, " ")}`;
    const html = `
      <h2>New Hiring Request — ${escapeHtml(site.brand)}</h2>
      <p><strong>Name:</strong> ${safeName}</p>
      <p><strong>Email:</strong> ${safeEmail}</p>
      <p><strong>Brief:</strong><br/>${safeBrief}</p>
      <p><strong>Budget:</strong> ${safeBudget}</p>
      <p><strong>Timeline:</strong> ${safeTimeline}</p>
      <p><strong>Original Question:</strong> ${safeQuestion}</p>
      <hr/>
      <p>Received at ${new Date().toISOString()}</p>
    `;

    if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
      console.log("[api/hire] Inquiry received (SMTP not configured):", {
        name,
        email,
        budget: budget || "N/A",
        timeline: timeline || "N/A",
      });
      return NextResponse.json({
        ok: true,
        message: "received (email not sent - SMTP not configured)",
      });
    }

    const nodemailer = await import("nodemailer");
    const port = Number(SMTP_PORT) || 587;

    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port,
      secure: port === 465,
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS,
      },
    });

    await transporter.sendMail({
      from: `"${site.brand} Portfolio Contact" <${SMTP_USER}>`,
      to: HIRE_EMAIL_RECIPIENT,
      replyTo: email,
      subject,
      html,
    });

    return NextResponse.json({ ok: true, message: "Email sent" });
  } catch (err) {
    console.error("[api/hire] POST error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

