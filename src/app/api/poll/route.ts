import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getActivePoll, getDb } from "@/lib/db";
import { isAdminAuthenticated } from "@/lib/auth";

export async function GET() {
  const poll = getActivePoll();
  return NextResponse.json({ poll });
}

export async function PUT(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const question = String(body.question || "").trim();
    const options: string[] = Array.isArray(body.options)
      ? body.options.map((o: unknown) => String(o).trim()).filter(Boolean)
      : [];

    if (!question || options.length < 2) {
      return NextResponse.json(
        { error: "A poll question and at least 2 options are required." },
        { status: 400 }
      );
    }

    const db = getDb();
    const now = new Date().toISOString();
    const tx = db.transaction(() => {
      db.prepare("UPDATE polls SET is_active = 0 WHERE is_active = 1").run();
      const pollRes = db
        .prepare("INSERT INTO polls (question, is_active, created_at) VALUES (?, 1, ?)")
        .run(question, now);
      const pollId = pollRes.lastInsertRowid;
      const stmt = db.prepare(
        "INSERT INTO poll_options (poll_id, label, votes) VALUES (?, ?, 0)"
      );
      for (const opt of options.slice(0, 6)) {
        stmt.run(pollId, opt);
      }
    });
    tx();

    revalidatePath("/");
    const poll = getActivePoll();
    return NextResponse.json({ poll });
  } catch {
    return NextResponse.json({ error: "Failed to update poll." }, { status: 500 });
  }
}
