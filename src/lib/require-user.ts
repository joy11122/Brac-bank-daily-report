import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

type AppRole = "ADMIN" | "OPERATOR";
type AccessResult =
  | { user: NonNullable<Awaited<ReturnType<typeof auth>>["user"]>; response: null }
  | { user: null; response: NextResponse };

export async function requireUser(roles?: AppRole[]): Promise<AccessResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { user: null, response: NextResponse.json({ error: "Authentication required. Please sign in again." }, { status: 401 }) };
  }
  if (roles && !roles.includes(session.user.role)) {
    return { user: null, response: NextResponse.json({ error: "Administrator permission is required." }, { status: 403 }) };
  }
  return { user: session.user, response: null };
}
