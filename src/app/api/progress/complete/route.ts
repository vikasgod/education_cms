import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { errorResponse } from "@/lib/http";
import { Order } from "@/models/Order";
import { Progress } from "@/models/Progress";

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser();
    const body = await request.json() as { courseId?: unknown };
    if (typeof body.courseId !== "string" || !mongoose.isValidObjectId(body.courseId)) {
      return NextResponse.json({ error: "Valid courseId is required" }, { status: 400 });
    }

    await connectDB();
    const order = await Order.exists({ userId: user.id, courseId: body.courseId, status: "paid" });
    if (!order) return NextResponse.json({ error: "Course not purchased" }, { status: 403 });

    const progress = await Progress.findOneAndUpdate(
      { userId: user.id, courseId: body.courseId, videoKey: body.courseId },
      { completed: true },
      { upsert: true, new: true },
    );
    return NextResponse.json({ ok: true, progress });
  } catch (error) {
    return errorResponse(error);
  }
}
