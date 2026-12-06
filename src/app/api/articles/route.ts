import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getDb, type Article } from "@/lib/db";
import { getCategoryByName, slugify } from "@/lib/categories";
import { isAdminAuthenticated } from "@/lib/auth";

function ensureUniqueSlug(baseSlug: string, excludeId?: number): string {
  const db = getDb();
  let candidate = baseSlug || `article-${Date.now()}`;
  let suffix = 1;
  while (true) {
    const existing = excludeId
      ? (db
          .prepare("SELECT id FROM articles WHERE slug = ? AND id != ?")
          .get(candidate, excludeId) as { id: number } | undefined)
      : (db.prepare("SELECT id FROM articles WHERE slug = ?").get(candidate) as
          | { id: number }
          | undefined);
    if (!existing) return candidate;
    suffix += 1;
    candidate = `${baseSlug}-${suffix}`;
  }
}

export async function GET(req: NextRequest) {
  const db = getDb();
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const status = searchParams.get("status");
  const limit = Math.min(Number(searchParams.get("limit") || 50), 100);
  const offset = Math.max(Number(searchParams.get("offset") || 0), 0);

  const isAdmin = await isAdminAuthenticated();
  const conditions: string[] = [];
  const params: (string | number)[] = [];

  if (!isAdmin || (status && status !== "all")) {
    const effectiveStatus = isAdmin && status ? status : "published";
    conditions.push("status = ?");
    params.push(effectiveStatus);
  }

  if (category && category !== "all") {
    conditions.push("(category_slug = ? OR category = ?)");
    params.push(category, category);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const articles = db
    .prepare(
      `SELECT * FROM articles ${whereClause} ORDER BY is_pinned DESC, created_at DESC, id DESC LIMIT ? OFFSET ?`
    )
    .all(...params, limit, offset) as Article[];

  const totalRow = db
    .prepare(`SELECT COUNT(*) as total FROM articles ${whereClause}`)
    .get(...params) as { total: number };

  return NextResponse.json({ articles, total: totalRow.total });
}

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const title = String(body.title || "").trim();
    const categoryInput = String(body.category || "").trim();
    const author = String(body.author || "").trim() || "Editorial Desk";
    const excerpt = String(body.excerpt || "").trim();
    const content = String(body.content || "").trim();
    const featuredImage =
      String(body.featured_image || "").trim() || "/images/seed/default-news.svg";
    const isPinned = body.is_pinned ? 1 : 0;
    const status = body.status === "draft" ? "draft" : "published";

    if (!title || !excerpt || !content) {
      return NextResponse.json(
        { error: "Title, excerpt, and content are required." },
        { status: 400 }
      );
    }

    const catInfo = getCategoryByName(categoryInput);
    if (!catInfo) {
      return NextResponse.json(
        {
          error:
            "Category must be one of: Political Issues, Social Issues, Election Issues, or Public Issues.",
        },
        { status: 400 }
      );
    }

    const rawSlug = String(body.slug || "").trim() || title;
    const uniqueSlug = ensureUniqueSlug(slugify(rawSlug));
    const now = new Date().toISOString();

    const db = getDb();
    const createTx = db.transaction(() => {
      if (isPinned === 1) {
        db.prepare("UPDATE articles SET is_pinned = 0 WHERE is_pinned = 1").run();
      }
      const info = db
        .prepare(
          `INSERT INTO articles (
            title, slug, category, category_slug, author, excerpt, content,
            featured_image, is_pinned, status, views, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)`
        )
        .run(
          title,
          uniqueSlug,
          catInfo.name,
          catInfo.slug,
          author,
          excerpt,
          content,
          featuredImage,
          isPinned,
          status,
          now,
          now
        );
      return db
        .prepare("SELECT * FROM articles WHERE id = ?")
        .get(info.lastInsertRowid) as Article;
    });

    const created = createTx();

    revalidatePath("/");
    revalidatePath(`/category/${created.category_slug}`);
    revalidatePath(`/article/${created.slug}`);

    return NextResponse.json({ article: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/articles error:", err);
    return NextResponse.json({ error: "Failed to create article." }, { status: 500 });
  }
}
