import { NextRequest, NextResponse } from "next/server";
import { getDb, type CitizenIssue } from "@/lib/db";
import { getCategoryByName, slugify } from "@/lib/categories";
import { isAdminAuthenticated } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const issueId = Number(id);
  const db = getDb();
  const existing = db
    .prepare("SELECT * FROM citizen_issues WHERE id = ?")
    .get(issueId) as CitizenIssue | undefined;

  if (!existing) {
    return NextResponse.json({ error: "Submission not found" }, { status: 404 });
  }

  const body = await req.json();
  const action = String(body.action || "");

  if (action === "convert_to_draft") {
    const catInfo = getCategoryByName(existing.category) || {
      name: "Public Issues" as const,
      slug: "public-issues" as const,
    };
    const baseSlug = slugify(existing.headline) || `citizen-report-${issueId}`;
    let candidate = baseSlug;
    let suffix = 1;
    while (db.prepare("SELECT id FROM articles WHERE slug = ?").get(candidate)) {
      suffix += 1;
      candidate = `${baseSlug}-${suffix}`;
    }

    const now = new Date().toISOString();
    const author = existing.is_confidential
      ? "Citizen Desk (Confidential Source)"
      : `${existing.name} (${existing.city_region})`;
    const excerpt =
      existing.details.length > 180
        ? existing.details.slice(0, 177).trim() + "..."
        : existing.details;
    const content = `## Citizen Report from ${existing.city_region}\n\n${existing.details}\n\n---\n*Submitted via New Political Era Citizen Desk.*`;

    let createdArticleId: number | bigint = 0;
    const tx = db.transaction(() => {
      const info = db
        .prepare(
          `INSERT INTO articles (
            title, slug, category, category_slug, author, excerpt, content,
            featured_image, is_pinned, status, views, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, '/images/seed/default-news.svg', 0, 'draft', 0, ?, ?)`
        )
        .run(
          existing.headline,
          candidate,
          catInfo.name,
          catInfo.slug,
          author,
          excerpt,
          content,
          now,
          now
        );
      createdArticleId = info.lastInsertRowid;
      db.prepare("UPDATE citizen_issues SET status = 'converted' WHERE id = ?").run(
        issueId
      );
    });
    tx();

    const updatedIssue = db
      .prepare("SELECT * FROM citizen_issues WHERE id = ?")
      .get(issueId);
    const createdArticle = db
      .prepare("SELECT * FROM articles WHERE id = ?")
      .get(createdArticleId);

    return NextResponse.json({ issue: updatedIssue, article: createdArticle });
  }

  const status =
    body.status === "reviewed" || body.status === "converted" || body.status === "pending"
      ? body.status
      : "reviewed";

  db.prepare("UPDATE citizen_issues SET status = ? WHERE id = ?").run(status, issueId);
  const updated = db
    .prepare("SELECT * FROM citizen_issues WHERE id = ?")
    .get(issueId);

  return NextResponse.json({ issue: updated });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const db = getDb();
  db.prepare("DELETE FROM citizen_issues WHERE id = ?").run(Number(id));
  return NextResponse.json({ deleted: true });
}
