import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { errorResponse } from "@/lib/http";
import { finalizeExamAttempt, serializeExamAttempt, type ExamRecord, type AttemptRecord } from "@/lib/exam-attempt";
import { Exam } from "@/models/Exam";
import { ExamAttempt } from "@/models/ExamAttempt";

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser();
    const body = await request.json() as { attemptId?: unknown };
    if (typeof body.attemptId !== "string" || !mongoose.isValidObjectId(body.attemptId)) {
      return NextResponse.json({ error: "Invalid exam attempt" }, { status: 400 });
    }

    await connectDB();
    const attempt = await ExamAttempt.findOne({ _id: body.attemptId, userId: user.id }).lean<AttemptRecord>();
    if (!attempt) return NextResponse.json({ error: "Exam attempt not found" }, { status: 404 });
    const exam = await Exam.findById(attempt.examId).lean<ExamRecord>();
    if (!exam) return NextResponse.json({ error: "Exam unavailable" }, { status: 404 });
    const completed = attempt.status === "in_progress"
      ? await finalizeExamAttempt(String(attempt._id))
      : attempt;
    return NextResponse.json(serializeExamAttempt(exam, completed));
  } catch (error) {
    return errorResponse(error);
  }
}
