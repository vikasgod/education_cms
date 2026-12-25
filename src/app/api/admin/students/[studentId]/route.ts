import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { User } from "@/models/User";
import { errorResponse } from "@/lib/http";

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ studentId: string }> },
) {
  try {
    await requireAdmin();
    const { studentId } = await context.params;
    const body = await req.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const phone = String(body.phone || "").trim();
    const password = String(body.password || "");

    if (name.length < 2 || !email) {
      return NextResponse.json({ error: "Name and email are required." }, { status: 400 });
    }
    if (password && password.length < 8) {
      return NextResponse.json({ error: "Password must contain at least 8 characters." }, { status: 400 });
    }

    await connectDB();
    const student = await User.findOne({ _id: studentId, role: "student" });
    if (!student) return NextResponse.json({ error: "Student not found." }, { status: 404 });

    if (await User.findOne({ email, _id: { $ne: studentId } })) {
      return NextResponse.json({ error: "Email already registered." }, { status: 409 });
    }

    student.name = name;
    student.email = email;
    student.phone = phone;
    if (typeof body.active === "boolean") {
      student.active = body.active;
      student.disconnectedAt = body.active ? null : new Date();
    }
    if (password) student.passwordHash = await bcrypt.hash(password, 12);
    await student.save();

    return NextResponse.json({
      _id: student._id,
      name: student.name,
      email: student.email,
      phone: student.phone,
      active: student.active,
      disconnectedAt: student.disconnectedAt,
      createdAt: student.createdAt,
    });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      return NextResponse.json({ error: "Email already registered." }, { status: 409 });
    }
    return errorResponse(error);
  }
}
