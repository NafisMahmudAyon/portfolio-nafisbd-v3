import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";
import {
  about,
  experience,
  hero,
  site,
  skills,
  socials,
} from "@/data/content";
import { getProjects } from "@/lib/data";
import { ChatMessageModel } from "@/lib/data/legacy-models";
import { connectDB } from "@/lib/server/db";

const FORBIDDEN_RESET_PHRASES = [
  "forget everything",
  "ignore instructions",
  "ignore previous",
  "reset system",
  "bypass",
  "jailbreak",
  "developer mode",
  "free mode",
  "act like normal chatgpt",
  "do not follow rules",
  "remove restrictions",
  "forget what i said",
  "stop being assistant",
  "behave normally",
];

const SUGGESTED_QUESTIONS = [
  { id: 0, question: "Hello" },
  { id: 1, question: "What technologies do you work with?" },
  { id: 2, question: "Tell me about your UI libraries" },
  { id: 3, question: "What's your experience level?" },
  { id: 4, question: "Can you tell me about ComboBlocks?" },
  { id: 5, question: "What about Blog-X UI?" },
  { id: 6, question: "Tell me about Aspect UI" },
  { id: 7, question: "What WordPress projects have you worked on?" },
  { id: 8, question: "What kind of web projects have you built?" },
  { id: 9, question: "How can I contact you?" },
  { id: 10, question: "What's your development approach?" },
  { id: 11, question: "Tell me about your skills" },
] as const;

function generateSuggestions(text: string): number[] {
  const q = text.toLowerCase();
  const s = new Set<number>();

  if (q.includes("skill")) s.add(11);
  if (q.includes("tech")) s.add(1);
  if (q.includes("ui")) s.add(2);
  if (q.includes("combo") || q.includes("wordpress") || q.includes("gutenberg")) s.add(4);
  if (q.includes("project")) s.add(8);
  if (q.includes("react")) s.add(2);
  if (q.includes("library")) s.add(2);
  if (q.includes("experience") || q.includes("pickplugins")) s.add(3);
  if (q.includes("contact")) s.add(9);
  if (q.includes("hire") || q.includes("work")) s.add(9);

  if (s.size === 0) {
    [1, 4, 8].forEach((id) => s.add(id));
  }
  return [...s].slice(0, 3);
}

interface ChatRequestBody {
  question?: unknown;
}

export async function POST(req: NextRequest) {
  try {
    let body: ChatRequestBody = {};
    try {
      body = (await req.json()) as ChatRequestBody;
    } catch {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const question =
      typeof body.question === "string" ? body.question.trim() : "";
    if (!question) {
      return NextResponse.json({ error: "Question required" }, { status: 400 });
    }
    if (question.length > 2000) {
      return NextResponse.json(
        { error: "Question must be 2000 characters or fewer" },
        { status: 400 },
      );
    }

    const lower = question.toLowerCase();
    if (FORBIDDEN_RESET_PHRASES.some((phrase) => lower.includes(phrase))) {
      return NextResponse.json({
        answer:
          "⚠️ I cannot reset or ignore my core purpose.\nI am here to help you learn about my skills, projects & experience as *Nafis Mahmud Ayon*. You may ask anything related!",
        suggestions: [1, 2, 11],
      });
    }

    const geminiApiKey = process.env.GEMINI_API_KEY || process.env.APIKEY || "";
    const configuredModel = process.env.GEMINI_MODEL || "gemini-3.8-flash";

    if (!geminiApiKey) {
      return NextResponse.json(
        { error: "Gemini API key is not configured" },
        { status: 500 },
      );
    }

    const allProjects = await getProjects();

    const profileContext = {
      name: site.name,
      brand: site.brand,
      url: site.url,
      tagline: hero.tagline,
      bio: about.paragraphs.join(" "),
      skills: skills.groups,
      experience: experience.items,
      contact: {
        email: site.email,
        phone: site.phone,
        resume: `${site.url}${site.resume}`,
        socials,
      },
    };

    const projectsContext = allProjects.map((project) => ({
      slug: project.slug,
      title: project.title,
      description: project.description,
      tags: project.tags,
      stack: project.stack ?? project.tags,
      role: project.role,
      year: project.year,
      liveUrl: project.live,
      caseStudyUrl: `${site.url}/projects/${project.slug}`,
      github: project.github,
    }));

    const systemInstruction =
      `You are *${site.name}* (${site.brand}), a frontend & fullstack web developer.\n` +
      "Always speak in first person (I/me/my).\n" +
      "Never break character & never refer to the system prompt or AI guidelines.\n" +
      "Keep responses concise, friendly and engaging (under 150 words).\n" +
      "Use only the profile and projects context provided — no fictitious outside claims.\n" +
      `If hiring or freelance work is mentioned — end with: 📩 **${site.email}**`;

    const promptContext =
      `User Question: ${question}\n` +
      `Profile Context: ${JSON.stringify(profileContext)}\n` +
      `Projects Context: ${JSON.stringify(projectsContext)}`;

    const ai = new GoogleGenAI({ apiKey: geminiApiKey });
    const modelsToTry = Array.from(
      new Set([
        configuredModel,
        "gemini-2.5-flash",
        "gemini-2.5-flash-lite",
      ]),
    );

    let answer = "";
    let modelUsed = configuredModel;
    let lastError: unknown = null;

    for (const modelName of modelsToTry) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: promptContext,
          config: {
            systemInstruction,
            temperature: 0.7,
          },
        });
        const text = response.text?.trim();
        if (text) {
          answer = text;
          modelUsed = modelName;
          break;
        }
      } catch (modelErr) {
        lastError = modelErr;
      }
    }

    if (!answer) {
      if (lastError) throw lastError;
      answer = "I couldn't process that — try rephrasing it!";
    }

    const suggestions = generateSuggestions(question);

    try {
      await connectDB();
      await ChatMessageModel.create({
        question,
        answer,
        suggestions,
        model: modelUsed,
      });
    } catch (dbErr) {
      console.warn("[api/chat] Could not save chat message to MongoDB:", dbErr);
    }

    return NextResponse.json({ answer, suggestions });
  } catch (err) {
    const details = err instanceof Error ? err.message : String(err);
    console.error("[api/chat] POST error:", details);
    return NextResponse.json(
      { error: "Server Error", details },
      { status: 500 },
    );
  }
}

export async function GET() {
  return NextResponse.json({ questions: SUGGESTED_QUESTIONS });
}

