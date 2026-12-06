import { NextRequest, NextResponse } from "next/server";
import { getDb, type CitizenIssue } from "@/lib/db";
import { getCategoryByName } from "@/lib/categories";
import { isAdminAuthenticated } from "@/lib/auth";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDb();
  const issues = db
    .prepare("SELECT * FROM citizen_issues ORDER BY created_at DESC, id DESC")
    .all() as CitizenIssue[];

  return NextResponse.json({ issues });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const contact = String(body.contact || "").trim();
    const cityRegion = String(body.city_region || "").trim();
    const categoryInput = String(body.category || "").trim();
    const headline = String(body.headline || "").trim();
    const details = String(body.details || "").trim();
    const isConfidential = body.is_confidential ? 1 : 0;

    if (!name || !contact || !cityRegion || !headline || !details) {
      return NextResponse.json(
        { error: "All required fields must be filled out." },
        { status: 400 }
      );
    }

    const catInfo = getCategoryByName(categoryInput);
    if (!catInfo) {
      return NextResponse.json(
        { error: "Please select a valid issue category." },
        { status: 400 }
      );
    }

    const db = getDb();
    const now = new Date().toISOString();
    const result = db
      .prepare(
        `INSERT INTO citizen_issues (
          name, contact, city_region, category, headline, details, is_confidential, status, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?)`
      )
      .run(
        name.slice(0, 120),
        contact.slice(0, 160),
        cityRegion.slice(0, 120),
        catInfo.name,
        headline.slice(0, 220),
        details.slice(0, 5000),
        isConfidential,
        now
      );

    const issue = db
      .prepare("SELECT * FROM citizen_issues WHERE id = ?")
      .get(result.lastInsertRowid) as CitizenIssue;

    return NextResponse.json({ issue }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to submit issue." },
      { status: 500 }
    );
  }
}
