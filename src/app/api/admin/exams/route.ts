import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { errorResponse } from "@/lib/http";
import { Exam } from "@/models/Exam";
import { Course } from "@/models/Course";
import { examSchema } from "@/lib/validators";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();
    const courseId = request.nextUrl.searchParams.get("courseId");
    if (!courseId || !mongoose.isValidObjectId(courseId)) {
      return NextResponse.json({ error: "Choose a valid course" }, { status: 400 });
    }

    await connectDB();
    const exam = await Exam.findOne({ courseId }).sort({ updatedAt: -1 }).lean();
    if (!exam) return NextResponse.json({ error: "No exam has been created for this course" }, { status: 404 });
    return NextResponse.json(exam);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
    const body = examSchema.parse(await request.json());
    await connectDB();
    if (!await Course.exists({ _id: body.courseId })) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }
    const exam = await Exam.findOneAndUpdate(
      { courseId: body.courseId },
      { $set: { ...body, videoKey: body.courseId, active: true } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
    );
    return NextResponse.json(exam);
  } catch (error) {
    return errorResponse(error);
  }
}
