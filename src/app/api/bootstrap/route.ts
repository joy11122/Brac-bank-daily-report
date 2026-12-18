import { NextResponse } from "next/server";

export const runtime = "nodejs";

// Retired: initial administrator creation is now handled by the protected /setup page.
export async function POST() {
  return NextResponse.json(
    { error: "This bootstrap endpoint has been retired. Use the one-time /setup page." },
    { status: 410 },
  );
}
