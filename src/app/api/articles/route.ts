import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { Article } from "@/models/Article";

// GET /api/articles - List articles
export async function GET() {
  try {
    await connectToDatabase();
    const articles = await Article.find({}).populate("author", "name").sort({ createdAt: -1 });
    return NextResponse.json({ articles });
  } catch (error: any) {
    return NextResponse.json({ error: "Failed to retrieve articles." }, { status: 500 });
  }
}

// POST /api/articles - Create article (Admin only)
export async function POST(req: Request) {
  try {
    const role = req.headers.get("x-user-role");
    const userId = req.headers.get("x-user-id");

    if (role !== "admin" || !userId) {
      return NextResponse.json({ error: "Access forbidden. Admin role required." }, { status: 403 });
    }

    const { title, summary, content, coverImageUrl, tags, isPremium } = await req.json();

    if (!title || !summary || !content) {
      return NextResponse.json({ error: "Missing required article content." }, { status: 400 });
    }

    const slug = title.toLowerCase().replace(/[^a-zA-Z0-9]+/g, "-").replace(/(^-|-$)+/g, "");

    await connectToDatabase();

    const existing = await Article.findOne({ slug });
    const finalSlug = existing 
      ? `${slug}-${Date.now().toString().substring(8)}`
      : slug;

    const newArticle = await Article.create({
      title,
      summary,
      content,
      coverImageUrl: coverImageUrl || "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800",
      author: userId,
      tags: tags || [],
      isPremium: isPremium || false,
    });

    newArticle.slug = finalSlug;
    await newArticle.save();

    return NextResponse.json({ message: "Article published successfully.", article: newArticle }, { status: 201 });
  } catch (error: any) {
    console.error("Publishing article failed:", error);
    return NextResponse.json({ error: error.message || "Failed to publish article." }, { status: 500 });
  }
}
