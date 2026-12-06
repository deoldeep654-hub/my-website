import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getActivePoll, getDb } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const optionId = Number(body.optionId);
    if (!optionId) {
      return NextResponse.json({ error: "optionId is required." }, { status: 400 });
    }

    const db = getDb();
    const option = db
      .prepare("SELECT id FROM poll_options WHERE id = ?")
      .get(optionId);
    if (!option) {
      return NextResponse.json({ error: "Poll option not found." }, { status: 404 });
    }

    db.prepare("UPDATE poll_options SET votes = votes + 1 WHERE id = ?").run(optionId);
    revalidatePath("/");
    const poll = getActivePoll();
    return NextResponse.json({ poll });
  } catch {
    return NextResponse.json({ error: "Failed to record vote." }, { status: 500 });
  }
}
