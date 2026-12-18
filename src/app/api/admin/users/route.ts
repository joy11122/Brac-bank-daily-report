import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/mongodb";
import { requireUser } from "@/lib/require-user";
import User from "@/models/User";

export const runtime = "nodejs";

export async function GET() {
  const access = await requireUser(["ADMIN"]);
  if (access.response) return access.response;

  try {
    await connectToDatabase();
    const users = await User.find().select("name email role active createdAt").sort({ createdAt: -1 }).lean();
    return NextResponse.json({
      data: users.map(user => ({
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        active: user.active,
        createdAt: user.createdAt,
      })),
    }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    console.error("List users failed", error);
    return NextResponse.json({ error: "Could not load users. Verify MongoDB connection and database permissions." }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  const access = await requireUser(["ADMIN"]);
  if (access.response) return access.response;

  try {
    const body = await request.json() as Record<string, unknown>;
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.toLowerCase().trim() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const role = body.role === "ADMIN" ? "ADMIN" : body.role === "OPERATOR" ? "OPERATOR" : null;

    if (name.length < 2 || name.length > 100 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      password.length < 12 || password.length > 200 || !role) {
      return NextResponse.json({ error: "Invalid user details. Password must contain at least 12 characters." }, { status: 400 });
    }

    await connectToDatabase();
    const user = await User.create({
      name,
      email,
      passwordHash: await bcrypt.hash(password, 12),
      role,
    });
    return NextResponse.json({
      data: { id: String(user._id), name: user.name, email: user.email, role: user.role },
    }, { status: 201, headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      return NextResponse.json({ error: "This email is already registered." }, { status: 409 });
    }
    console.error("Create user failed", error);
    return NextResponse.json({ error: "Could not create user. Verify MongoDB connection and database permissions." }, { status: 503 });
  }
}
