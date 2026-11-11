import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { invalidatePostsCache } from "@/lib/data";
import { generateDailyBlogPost } from "@/lib/server/blog-generator";

export const maxDuration = 60;

interface GenerateRequestBody {
  topic?: string;
  category?: string;
  postToFacebook?: boolean;
  secret?: string;
}

export async function POST(req: NextRequest) {
  const validSecret = process.env.CRON_SECRET || process.env.SOCIAL_API_KEY;
  if (!validSecret) {
    return NextResponse.json(
      { error: "CRON_SECRET or SOCIAL_API_KEY is not configured on the server" },
      { status: 503 },
    );
  }

  let body: GenerateRequestBody = {};
  try {
    body = (await req.json()) as GenerateRequestBody;
  } catch {
    // Allow empty body when auth is passed via headers
  }

  const authHeader = req.headers.get("authorization");
  const headerKey = req.headers.get("x-social-api-key");
  const isAuthorized =
    body.secret === validSecret ||
    headerKey === validSecret ||
    authHeader === `Bearer ${validSecret}`;

  if (!isAuthorized) {
    return NextResponse.json(
      { error: "Unauthorized: invalid security key" },
      { status: 401 },
    );
  }

  try {
    const result = await generateDailyBlogPost({
      customTopic: typeof body.topic === "string" ? body.topic : undefined,
      category: typeof body.category === "string" ? body.category : undefined,
      postToFacebook: body.postToFacebook !== false,
    });

    invalidatePostsCache();
    revalidatePath("/");
    revalidatePath("/blog");
    revalidatePath(`/blog/${result.blog.slug}`);
    revalidatePath("/sitemap.xml");
    revalidatePath("/llms.txt");
    revalidatePath("/llms-full.txt");
    revalidatePath("/feed.xml");

    return NextResponse.json({
      success: true,
      blog: result.blog,
      facebook: result.facebookResult,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to generate blog";
    console.error("[api/blog/generate] POST error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

