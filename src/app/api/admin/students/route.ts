import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { User } from "@/models/User";
import { errorResponse } from "@/lib/http";

export async function GET() {
  try {
    await requireAdmin();
    await connectDB();
    const students = await User.find({ role: "student" })
      .select("name email phone active disconnectedAt createdAt")
      .sort({ createdAt: -1 })
      .lean();
    return NextResponse.json(students);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const phone = String(body.phone || "").trim();
    const password = String(body.password || "");
    if (name.length < 2 || !email || password.length < 8) {
      return NextResponse.json(
        { error: "Name, email and a password of at least 8 characters are required." },
        { status: 400 },
      );
    }

    await connectDB();
    if (await User.findOne({ email })) {
      return NextResponse.json({ error: "Email already registered." }, { status: 409 });
    }

    const student = await User.create({
      name,
      email,
      phone,
      passwordHash: await bcrypt.hash(password, 12),
      role: "student",
      active: body.active !== false,
      disconnectedAt: body.active === false ? new Date() : null,
    });
    return NextResponse.json(student, { status: 201 });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      return NextResponse.json({ error: "Email already registered." }, { status: 409 });
    }
    return errorResponse(error);
  }
}
