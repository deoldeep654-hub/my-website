import { NextResponse } from "next/server";
import { getStoredAdminUsername, isAdminAuthenticated } from "@/lib/auth";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json({
    authenticated,
    username: authenticated ? getStoredAdminUsername() : undefined,
  });
}
