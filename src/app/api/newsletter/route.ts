import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const db = getDb();
    const now = new Date().toISOString();
    db.prepare(
      "INSERT OR IGNORE INTO subscribers (email, created_at) VALUES (?, ?)"
    ).run(email, now);

    return NextResponse.json({
      subscribed: true,
      message: "You are subscribed to New Political Era Reader Alerts.",
    });
  } catch {
    return NextResponse.json({ error: "Subscription failed." }, { status: 500 });
  }
}
