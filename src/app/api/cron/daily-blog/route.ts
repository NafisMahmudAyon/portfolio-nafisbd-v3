import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { invalidatePostsCache } from "@/lib/data";
import { generateDailyBlogPost } from "@/lib/server/blog-generator";

export const maxDuration = 60;

function checkAuthorization(
  req: NextRequest,
  bodySecret?: string,
): { ok: true } | { ok: false; status: number; error: string } {
  const validSecret = process.env.CRON_SECRET || process.env.SOCIAL_API_KEY;
  if (!validSecret) {
    return {
      ok: false,
      status: 503,
      error: "CRON_SECRET or SOCIAL_API_KEY is not configured on the server",
    };
  }

  // 1. Native Vercel Cron invocation sends `authorization: Bearer <CRON_SECRET>`
  // when CRON_SECRET is defined in Vercel project environment settings.
  const authHeader = req.headers.get("authorization");
  if (authHeader && authHeader === `Bearer ${validSecret}`) return { ok: true };

  // 2. Custom header supported for automated external scripts or GitHub Actions
  const headerKey = req.headers.get("x-social-api-key");
  if (headerKey && headerKey === validSecret) return { ok: true };

  const queryKey = req.nextUrl.searchParams.get("key");
  if (queryKey && queryKey === validSecret) return { ok: true };

  if (bodySecret && bodySecret === validSecret) return { ok: true };

  return { ok: false, status: 401, error: "Unauthorized" };
}

function revalidateBlogRoutes(slug: string) {
  invalidatePostsCache();
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath(`/blog/${slug}`);
  revalidatePath("/sitemap.xml");
  revalidatePath("/llms.txt");
  revalidatePath("/llms-full.txt");
  revalidatePath("/feed.xml");
}

export async function GET(req: NextRequest) {
  const auth = checkAuthorization(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const postToFacebook = req.nextUrl.searchParams.get("postFacebook") !== "false";
    const customTopic = req.nextUrl.searchParams.get("topic") || undefined;
    const category = req.nextUrl.searchParams.get("category") || undefined;

    const result = await generateDailyBlogPost({
      customTopic,
      category,
      postToFacebook,
    });

    revalidateBlogRoutes(result.blog.slug);

    const appUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://portfolio.nafisbd.com").replace(
      /\/$/,
      "",
    );

    return NextResponse.json({
      success: true,
      message: "Daily blog post generated and processed successfully!",
      blog: {
        id: result.blog._id,
        title: result.blog.title,
        slug: result.blog.slug,
        category: result.blog.category,
        url: `${appUrl}/blog/${result.blog.slug}`,
      },
      facebook: result.facebookResult,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Daily blog generation failed";
    console.error("[api/cron/daily-blog] GET error:", message);
    return NextResponse.json(
      {
        success: false,
        error: message,
      },
      { status: 500 },
    );
  }
}

interface CronPostBody {
  topic?: string;
  category?: string;
  postToFacebook?: boolean;
  secret?: string;
}

export async function POST(req: NextRequest) {
  let body: CronPostBody = {};
  try {
    body = (await req.json()) as CronPostBody;
  } catch {
    // Allow empty body when authorized via header or query key
  }

  const auth = checkAuthorization(req, body.secret);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const result = await generateDailyBlogPost({
      customTopic: typeof body.topic === "string" ? body.topic : undefined,
      category: typeof body.category === "string" ? body.category : undefined,
      postToFacebook: body.postToFacebook !== false,
    });

    revalidateBlogRoutes(result.blog.slug);

    const appUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://portfolio.nafisbd.com").replace(
      /\/$/,
      "",
    );

    return NextResponse.json({
      success: true,
      message: "Blog post generated and processed successfully!",
      blog: {
        id: result.blog._id,
        title: result.blog.title,
        slug: result.blog.slug,
        category: result.blog.category,
        url: `${appUrl}/blog/${result.blog.slug}`,
      },
      facebook: result.facebookResult,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Daily blog generation failed";
    console.error("[api/cron/daily-blog] POST error:", message);
    return NextResponse.json(
      {
        success: false,
        error: message,
      },
      { status: 500 },
    );
  }
}

