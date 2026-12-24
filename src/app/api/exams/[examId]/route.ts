import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { finalizeExamAttempt, serializeExamAttempt, type AttemptRecord, type ExamRecord } from "@/lib/exam-attempt";
import { Exam } from "@/models/Exam";
import { ExamAttempt } from "@/models/ExamAttempt";
import { Order } from "@/models/Order";
import { Progress } from "@/models/Progress";
import { errorResponse } from "@/lib/http";

type RouteContext = { params: Promise<{ examId: string }> };

export async function GET(_request: NextRequest, { params }: RouteContext) {
  try {
    const user = await requireUser();
    const { examId } = await params;
    if (!mongoose.isValidObjectId(examId)) {
      return NextResponse.json({ error: "Invalid exam ID" }, { status: 400 });
    }

    await connectDB();
    const exam = await Exam.findById(examId).lean<ExamRecord>();
    if (!exam || !exam.active || exam.questions.length !== 10) {
      return NextResponse.json({ error: "Exam unavailable" }, { status: 404 });
    }
    const hasPaidOrder = await Order.exists({ userId: user.id, courseId: exam.courseId, status: "paid" });
    if (!hasPaidOrder) return NextResponse.json({ error: "Course not purchased" }, { status: 403 });
    const isVideoComplete = await Progress.exists({
      userId: user.id,
      courseId: exam.courseId,
      videoKey: String(exam.courseId),
      completed: true,
    });
    if (!isVideoComplete) return NextResponse.json({ error: "Complete the course video first" }, { status: 403 });

    let attempt = await ExamAttempt.findOne({ userId: user.id, examId }).sort({ createdAt: -1 }).lean<AttemptRecord>();
    if (attempt?.status === "in_progress" && attempt.expiresAt && attempt.expiresAt <= new Date()) {
      attempt = await finalizeExamAttempt(String(attempt._id));
    }
    return NextResponse.json(serializeExamAttempt(exam, attempt));
  } catch (error) {
    return errorResponse(error);
  }
}
