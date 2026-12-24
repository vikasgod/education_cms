import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { Teacher } from "@/models/Teacher";
import { requireAdmin } from "@/lib/auth";
import { errorResponse } from "@/lib/http";
import { teacherSchema } from "@/lib/validators";

type RouteContext = { params: Promise<{ teacherId: string }> };

export async function PUT(req: NextRequest, { params }: RouteContext) {
  try {
    await requireAdmin();
    const { teacherId } = await params;
    if (!mongoose.isValidObjectId(teacherId)) {
      return NextResponse.json({ error: "Invalid teacher ID" }, { status: 400 });
    }
    const body = teacherSchema.parse(await req.json());
    await connectDB();
    const item = await Teacher.findByIdAndUpdate(teacherId, body, { new: true, runValidators: true });
    if (!item) return NextResponse.json({ error: "Teacher not found" }, { status: 404 });
    return NextResponse.json(item);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(_req: NextRequest, { params }: RouteContext) {
  try {
    await requireAdmin();
    const { teacherId } = await params;
    if (!mongoose.isValidObjectId(teacherId)) {
      return NextResponse.json({ error: "Invalid teacher ID" }, { status: 400 });
    }
    await connectDB();
    const item = await Teacher.findByIdAndDelete(teacherId);
    if (!item) return NextResponse.json({ error: "Teacher not found" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
