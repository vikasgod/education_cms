import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { errorResponse } from "@/lib/http";
import { finalizeExamAttempt, serializeExamAttempt, type AttemptRecord, type ExamRecord } from "@/lib/exam-attempt";
import { Exam } from "@/models/Exam";
import { ExamAttempt } from "@/models/ExamAttempt";
import { Order } from "@/models/Order";
import { Progress } from "@/models/Progress";

const EXAM_DURATION_MS = 5 * 60 * 1000;

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser();
    const body = await request.json() as { examId?: unknown };
    if (typeof body.examId !== "string" || !mongoose.isValidObjectId(body.examId)) {
      return NextResponse.json({ error: "Choose a valid exam" }, { status: 400 });
    }

    await connectDB();
    const exam = await Exam.findById(body.examId).lean<ExamRecord>();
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

    let attempt = await ExamAttempt.findOne({ userId: user.id, examId: exam._id }).sort({ createdAt: -1 }).lean<AttemptRecord>();
    if (attempt?.status === "in_progress" && attempt.expiresAt && attempt.expiresAt <= new Date()) {
      attempt = await finalizeExamAttempt(String(attempt._id));
    }
    if (attempt) return NextResponse.json(serializeExamAttempt(exam, attempt));

    const startedAt = new Date();
    try {
      const created = await ExamAttempt.create({
        userId: user.id,
        examId: exam._id,
        attemptKey: `${user.id}:${String(exam._id)}`,
        status: "in_progress",
        startedAt,
        expiresAt: new Date(startedAt.getTime() + EXAM_DURATION_MS),
        answers: Array(10).fill(-1),
        questionsSnapshot: exam.questions.map(({ question, options, correctIndex }) => ({
          question,
          options,
          correctIndex,
        })),
      });
      attempt = await ExamAttempt.findById(created._id).lean<AttemptRecord>();
      if (!attempt) throw new Error("Could not load the new exam attempt");
    } catch (error) {
      if (!(typeof error === "object" && error !== null && "code" in error && error.code === 11000)) throw error;
      attempt = await ExamAttempt.findOne({ attemptKey: `${user.id}:${String(exam._id)}` }).lean<AttemptRecord>();
      if (!attempt) throw error;
    }

    return NextResponse.json(serializeExamAttempt(exam, attempt), { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
