import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { invalidatePostsCache } from "@/lib/data";

function extractSecret(req: NextRequest, bodySecret?: string): string | null {
  const headerSecret = req.headers.get("x-revalidate-secret");
  if (headerSecret) return headerSecret;

  const authHeader = req.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    return authHeader.slice("Bearer ".length).trim();
  }

  const querySecret = req.nextUrl.searchParams.get("secret");
  if (querySecret) return querySecret;

  if (typeof bodySecret === "string" && bodySecret.length > 0) {
    return bodySecret;
  }

  return null;
}

export async function POST(req: NextRequest) {
  const expectedSecret = process.env.REVALIDATE_SECRET;
  if (!expectedSecret) {
    return NextResponse.json(
      { ok: false, error: "REVALIDATE_SECRET is not configured on the server." },
      { status: 500 },
    );
  }

  let body: { secret?: string; path?: string; slug?: string } = {};
  try {
    body = (await req.json()) as { secret?: string; path?: string; slug?: string };
  } catch {
    // Allow empty body when secret is passed via header or query param
  }

  const providedSecret = extractSecret(req, body.secret);
  if (!providedSecret || providedSecret !== expectedSecret) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  invalidatePostsCache();
  const revalidated = ["/", "/projects", "/blog", "/sitemap.xml", "/llms.txt", "/llms-full.txt"];
  revalidatePath("/");
  revalidatePath("/projects");
  revalidatePath("/blog");
  revalidatePath("/sitemap.xml");
  revalidatePath("/llms.txt");
  revalidatePath("/llms-full.txt");

  if (typeof body.slug === "string" && body.slug.trim()) {
    const slug = body.slug.trim();
    revalidatePath(`/blog/${slug}`);
    revalidatePath(`/projects/${slug}`);
    revalidated.push(`/blog/${slug}`, `/projects/${slug}`);
  }

  if (typeof body.path === "string" && body.path.startsWith("/")) {
    revalidatePath(body.path);
    if (!revalidated.includes(body.path)) {
      revalidated.push(body.path);
    }
  }

  return NextResponse.json({
    ok: true,
    revalidated,
    timestamp: new Date().toISOString(),
  });
}

