import { NextRequest, NextResponse } from "next/server";
import { BlogPostModel } from "@/lib/data/legacy-models";
import { connectDB } from "@/lib/server/db";

function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = req.nextUrl;
    const page = Math.max(1, Number.parseInt(searchParams.get("page") || "1", 10) || 1);
    const limit = Math.max(
      1,
      Math.min(50, Number.parseInt(searchParams.get("limit") || "12", 10) || 12),
    );
    const category = searchParams.get("category");
    const tag = searchParams.get("tag");
    const search = searchParams.get("search");

    const filter: Record<string, unknown> = { isPublished: true };

    if (category && category !== "All") {
      filter.category = category;
    }

    if (tag) {
      filter.tags = tag;
    }

    if (search && search.trim()) {
      const safePattern = escapeRegex(search.trim());
      filter.$or = [
        { title: { $regex: safePattern, $options: "i" } },
        { excerpt: { $regex: safePattern, $options: "i" } },
        { tags: { $regex: safePattern, $options: "i" } },
      ];
    }

    const skip = (page - 1) * limit;

    const [blogs, total, categories] = await Promise.all([
      BlogPostModel.find(filter)
        .sort({ publishedAt: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select("-content")
        .lean(),
      BlogPostModel.countDocuments(filter),
      BlogPostModel.distinct("category", { isPublished: true }),
    ]);

    return NextResponse.json({
      blogs,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      categories,
    });
  } catch (err) {
    const details = err instanceof Error ? err.message : String(err);
    console.error("[api/blog] GET error:", details);
    return NextResponse.json(
      { error: "Failed to fetch blogs", details },
      { status: 500 },
    );
  }
}

