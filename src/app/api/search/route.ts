import { NextRequest, NextResponse } from "next/server";
import { getDb, type Article } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") || "").trim();

  if (!q) {
    return NextResponse.json({ articles: [] });
  }

  const db = getDb();
  const like = `%${q}%`;
  const articles = db
    .prepare(
      `SELECT id, title, slug, category, category_slug, author, excerpt, featured_image, created_at
       FROM articles
       WHERE status = 'published'
         AND (title LIKE ? OR content LIKE ? OR excerpt LIKE ? OR category LIKE ?)
       ORDER BY created_at DESC
       LIMIT 12`
    )
    .all(like, like, like, like) as Partial<Article>[];

  return NextResponse.json({ articles });
}
