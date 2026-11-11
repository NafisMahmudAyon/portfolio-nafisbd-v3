import type mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { BlogPostModel } from "@/lib/data/legacy-models";
import { connectDB } from "@/lib/server/db";

interface LeanBlogDoc {
  _id: mongoose.Types.ObjectId;
  slug: string;
  title: string;
  category: string;
  publishedAt: Date;
  [key: string]: unknown;
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await params;
    if (!slug) {
      return NextResponse.json({ error: "Slug is required" }, { status: 400 });
    }

    await connectDB();

    const blog = await BlogPostModel.findOneAndUpdate(
      { slug, isPublished: true },
      { $inc: { views: 1 } },
      { returnDocument: "after" },
    ).lean<LeanBlogDoc | null>();

    if (!blog) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    const [prevPost, nextPost, related] = await Promise.all([
      BlogPostModel.findOne({
        publishedAt: { $lt: blog.publishedAt },
        isPublished: true,
      })
        .sort({ publishedAt: -1 })
        .select("title slug")
        .lean(),
      BlogPostModel.findOne({
        publishedAt: { $gt: blog.publishedAt },
        isPublished: true,
      })
        .sort({ publishedAt: 1 })
        .select("title slug")
        .lean(),
      BlogPostModel.find({
        _id: { $ne: blog._id },
        category: blog.category,
        isPublished: true,
      })
        .limit(3)
        .select("title slug excerpt coverImage category publishedAt readTime")
        .lean(),
    ]);

    return NextResponse.json({
      blog,
      navigation: {
        prev: prevPost,
        next: nextPost,
      },
      related,
    });
  } catch (err) {
    const details = err instanceof Error ? err.message : String(err);
    console.error("[api/blog/[slug]] GET error:", details);
    return NextResponse.json(
      { error: "Server error", details },
      { status: 500 },
    );
  }
}

