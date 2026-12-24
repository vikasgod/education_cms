import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { errorResponse } from "@/lib/http";
import { CourseReview } from "@/models/CourseReview";
import { Order } from "@/models/Order";
import { Progress } from "@/models/Progress";

const reviewSchema = z.object({
  courseId: z.string().refine(mongoose.isValidObjectId, "Valid courseId is required"),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(5).max(1000),
});

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser();
    const { courseId, rating, comment } = reviewSchema.parse(await request.json());
    await connectDB();

    const [order, progress] = await Promise.all([
      Order.exists({ userId: user.id, courseId, status: "paid" }),
      Progress.exists({ userId: user.id, courseId, videoKey: courseId, completed: true }),
    ]);
    if (!order) return NextResponse.json({ error: "Purchase this course before reviewing it." }, { status: 403 });
    if (!progress) return NextResponse.json({ error: "Complete the course video before leaving a review." }, { status: 403 });

    const review = await CourseReview.findOneAndUpdate(
      { userId: user.id, courseId },
      { $set: { rating, comment } },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true },
    );
    return NextResponse.json({ ok: true, review });
  } catch (error) {
    return errorResponse(error);
  }
}
