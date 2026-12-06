import { NextRequest, NextResponse } from "next/server";
import { getDb, getCommentsByArticleId } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const articleId = Number(searchParams.get("articleId"));
  if (!articleId) {
    return NextResponse.json({ error: "articleId is required" }, { status: 400 });
  }
  const comments = getCommentsByArticleId(articleId);
  return NextResponse.json({ comments });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const articleId = Number(body.articleId);
    const authorName = String(body.authorName || "").trim();
    const content = String(body.content || "").trim();

    if (!articleId || !authorName || !content) {
      return NextResponse.json(
        { error: "Name and comment content are required." },
        { status: 400 }
      );
    }

    const db = getDb();
    const article = db
      .prepare("SELECT id FROM articles WHERE id = ? AND status = 'published'")
      .get(articleId);
    if (!article) {
      return NextResponse.json({ error: "Article not found." }, { status: 404 });
    }

    const now = new Date().toISOString();
    const result = db
      .prepare(
        "INSERT INTO comments (article_id, author_name, content, created_at) VALUES (?, ?, ?, ?)"
      )
      .run(articleId, authorName.slice(0, 80), content.slice(0, 2000), now);

    const comment = db
      .prepare("SELECT * FROM comments WHERE id = ?")
      .get(result.lastInsertRowid);

    return NextResponse.json({ comment }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to post comment." }, { status: 500 });
  }
}
