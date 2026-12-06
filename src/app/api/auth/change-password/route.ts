import { NextRequest, NextResponse } from "next/server";
import {
  createSessionToken,
  isAdminAuthenticated,
  SESSION_COOKIE_NAME,
  updateAdminCredentials,
} from "@/lib/auth";

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const currentPassword = String(body.currentPassword || "");
    const newPassword = String(body.newPassword || "");
    const newUsername = String(body.newUsername || "").trim();

    const result = updateAdminCredentials(currentPassword, newPassword, newUsername);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    const token = createSessionToken(result.username || "admin");
    const res = NextResponse.json({
      updated: true,
      username: result.username,
      message: "Admin password updated successfully.",
    });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch {
    return NextResponse.json(
      { error: "Failed to update password." },
      { status: 500 }
    );
  }
}
