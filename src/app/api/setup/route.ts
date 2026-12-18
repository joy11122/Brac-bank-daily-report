import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { timingSafeEqual } from "node:crypto";
import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/User";
import SetupState from "@/models/SetupState";

export const runtime = "nodejs";

function validSetupKey(provided: string, expected: string): boolean {
  const providedBuffer = Buffer.from(provided);
  const expectedBuffer = Buffer.from(expected);
  return providedBuffer.length === expectedBuffer.length && timingSafeEqual(providedBuffer, expectedBuffer);
}

async function isSetupAvailable(): Promise<boolean> {
  await connectToDatabase();
  const [userCount, setupState] = await Promise.all([
    User.countDocuments(),
    SetupState.exists({ _id: "initial-admin" }),
  ]);
  return userCount === 0 && !setupState;
}

export async function GET() {
  try {
    return NextResponse.json({ available: await isSetupAvailable() });
  } catch (error) {
    console.error("Check initial setup failed", error);
    return NextResponse.json({ error: "Could not check setup status." }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  const expectedKey = process.env.SETUP_SECRET;
  if (!expectedKey) {
    return NextResponse.json({ error: "Initial setup is not configured by the server." }, { status: 503 });
  }

  try {
    const body = await request.json() as Record<string, unknown>;
    const setupKey = typeof body.setupKey === "string" ? body.setupKey : "";
    if (!validSetupKey(setupKey, expectedKey)) {
      return NextResponse.json({ error: "Invalid setup key." }, { status: 401 });
    }

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.toLowerCase().trim() : "";
    const password = typeof body.password === "string" ? body.password : "";
    if (name.length < 2 || name.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 12 || password.length > 200) {
      return NextResponse.json({ error: "Enter a valid name, email and password (at least 12 characters)." }, { status: 400 });
    }

    await connectToDatabase();
    if (await User.countDocuments() !== 0) {
      return NextResponse.json({ error: "Initial setup is already closed." }, { status: 409 });
    }

    // The unique _id makes claiming setup atomic: only one request can proceed.
    await SetupState.create({ _id: "initial-admin", status: "creating" });

    try {
      const user = await User.create({
        name,
        email,
        passwordHash: await bcrypt.hash(password, 12),
        role: "ADMIN",
        active: true,
      });
      await SetupState.updateOne({ _id: "initial-admin" }, { $set: { status: "completed" } });
      return NextResponse.json({
        data: { id: String(user._id), name: user.name, email: user.email, role: user.role },
      }, { status: 201 });
    } catch (error) {
      // A successful user insert permanently closes setup even if finalization fails.
      if (await User.countDocuments() === 0) {
        await SetupState.deleteOne({ _id: "initial-admin", status: "creating" });
      }
      throw error;
    }
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      return NextResponse.json({ error: "Initial setup has already been claimed or this email is registered." }, { status: 409 });
    }
    console.error("Initial administrator setup failed", error);
    return NextResponse.json({ error: "Could not create the initial administrator." }, { status: 503 });
  }
}
