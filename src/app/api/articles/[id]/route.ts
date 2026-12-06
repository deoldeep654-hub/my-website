import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getDb, type Article } from "@/lib/db";
import { getCategoryByName, slugify } from "@/lib/categories";
import { isAdminAuthenticated } from "@/lib/auth";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const db = getDb();
  const article = db
    .prepare("SELECT * FROM articles WHERE id = ? OR slug = ?")
    .get(Number(id) || -1, id) as Article | undefined;

  if (!article) {
    return NextResponse.json({ error: "Article not found" }, { status: 404 });
  }

  if (article.status !== "published" && !(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Article not found" }, { status: 404 });
  }

  return NextResponse.json({ article });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const articleId = Number(id);
  const db = getDb();
  const existing = db
    .prepare("SELECT * FROM articles WHERE id = ?")
    .get(articleId) as Article | undefined;

  if (!existing) {
    return NextResponse.json({ error: "Article not found" }, { status: 404 });
  }

  try {
    const body = await req.json();
    const title =
      body.title !== undefined ? String(body.title).trim() : existing.title;
    const author =
      body.author !== undefined ? String(body.author).trim() : existing.author;
    const excerpt =
      body.excerpt !== undefined ? String(body.excerpt).trim() : existing.excerpt;
    const content =
      body.content !== undefined ? String(body.content).trim() : existing.content;
    const featuredImage =
      body.featured_image !== undefined
        ? String(body.featured_image).trim() || "/images/seed/default-news.svg"
        : existing.featured_image;
    const isPinned =
      body.is_pinned !== undefined ? (body.is_pinned ? 1 : 0) : existing.is_pinned;
    const status =
      body.status !== undefined
        ? body.status === "draft"
          ? "draft"
          : "published"
        : existing.status;

    let categoryName = existing.category;
    let categorySlug = existing.category_slug;
    if (body.category !== undefined) {
      const catInfo = getCategoryByName(String(body.category));
      if (!catInfo) {
        return NextResponse.json({ error: "Invalid category." }, { status: 400 });
      }
      categoryName = catInfo.name;
      categorySlug = catInfo.slug;
    }

    let nextSlug = existing.slug;
    if (body.slug !== undefined && String(body.slug).trim()) {
      const base = slugify(String(body.slug));
      if (base) {
        const collision = db
          .prepare("SELECT id FROM articles WHERE slug = ? AND id != ?")
          .get(base, articleId) as { id: number } | undefined;
        nextSlug = collision ? `${base}-${articleId}` : base;
      }
    }

    const now = new Date().toISOString();
    const updateTx = db.transaction(() => {
      if (isPinned === 1) {
        db.prepare("UPDATE articles SET is_pinned = 0 WHERE id != ?").run(articleId);
      }
      db.prepare(
        `UPDATE articles SET
          title = ?, slug = ?, category = ?, category_slug = ?, author = ?,
          excerpt = ?, content = ?, featured_image = ?, is_pinned = ?,
          status = ?, updated_at = ?
        WHERE id = ?`
      ).run(
        title,
        nextSlug,
        categoryName,
        categorySlug,
        author,
        excerpt,
        content,
        featuredImage,
        isPinned,
        status,
        now,
        articleId
      );
      return db
        .prepare("SELECT * FROM articles WHERE id = ?")
        .get(articleId) as Article;
    });

    const updated = updateTx();

    revalidatePath("/");
    revalidatePath(`/category/${existing.category_slug}`);
    revalidatePath(`/category/${updated.category_slug}`);
    revalidatePath(`/article/${existing.slug}`);
    revalidatePath(`/article/${updated.slug}`);

    return NextResponse.json({ article: updated });
  } catch (err) {
    console.error("PATCH /api/articles/[id] error:", err);
    return NextResponse.json({ error: "Failed to update article." }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const articleId = Number(id);
  const db = getDb();
  const existing = db
    .prepare("SELECT * FROM articles WHERE id = ?")
    .get(articleId) as Article | undefined;

  if (!existing) {
    return NextResponse.json({ error: "Article not found" }, { status: 404 });
  }

  db.prepare("DELETE FROM articles WHERE id = ?").run(articleId);

  revalidatePath("/");
  revalidatePath(`/category/${existing.category_slug}`);
  revalidatePath(`/article/${existing.slug}`);

  return NextResponse.json({ deleted: true });
}
