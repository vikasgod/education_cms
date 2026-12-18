import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { Testimonial } from "@/models/Testimonial";
import { requireAdmin } from "@/lib/auth";
import { errorResponse } from "@/lib/http";
import { testimonialSchema } from "@/lib/validators";

type RouteContext = { params: Promise<{ testimonialId: string }> };

export async function PUT(req: NextRequest, { params }: RouteContext) {
  try {
    await requireAdmin();
    const { testimonialId } = await params;
    if (!mongoose.isValidObjectId(testimonialId)) {
      return NextResponse.json({ error: "Invalid testimonial ID" }, { status: 400 });
    }
    const body = testimonialSchema.parse(await req.json());
    await connectDB();
    const item = await Testimonial.findByIdAndUpdate(testimonialId, body, { new: true, runValidators: true });
    if (!item) return NextResponse.json({ error: "Testimonial not found" }, { status: 404 });
    return NextResponse.json(item);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(_req: NextRequest, { params }: RouteContext) {
  try {
    await requireAdmin();
    const { testimonialId } = await params;
    if (!mongoose.isValidObjectId(testimonialId)) {
      return NextResponse.json({ error: "Invalid testimonial ID" }, { status: 400 });
    }
    await connectDB();
    const item = await Testimonial.findByIdAndDelete(testimonialId);
    if (!item) return NextResponse.json({ error: "Testimonial not found" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
