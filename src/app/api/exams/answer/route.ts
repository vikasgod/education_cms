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
    const body = await request.json() as { attemptId?: unknown; questionIndex?: unknown; answerIndex?: unknown };
    if (
      typeof body.attemptId !== "string" ||
      !mongoose.isValidObjectId(body.attemptId) ||
      !Number.isInteger(body.questionIndex) ||
      !Number.isInteger(body.answerIndex) ||
      Number(body.questionIndex) < 0 ||
      Number(body.questionIndex) > 9 ||
      Number(body.answerIndex) < 0 ||
      Number(body.answerIndex) > 3
    ) {
      return NextResponse.json({ error: "Invalid answer" }, { status: 400 });
    }

    await connectDB();
    const attempt = await ExamAttempt.findOne({ _id: body.attemptId, userId: user.id }).lean<AttemptRecord>();
    if (!attempt) return NextResponse.json({ error: "Exam attempt not found" }, { status: 404 });
    const exam = await Exam.findById(attempt.examId).lean<ExamRecord>();
    if (!exam) return NextResponse.json({ error: "Exam unavailable" }, { status: 404 });
    if (attempt.status !== "in_progress") {
      return NextResponse.json({ error: "This exam attempt is already submitted" }, { status: 409 });
    }
    if (!attempt.expiresAt || attempt.expiresAt <= new Date()) {
      const completed = await finalizeExamAttempt(String(attempt._id));
      return NextResponse.json(serializeExamAttempt(exam, completed), { status: 409 });
    }

    const now = new Date();
    const updated = await ExamAttempt.findOneAndUpdate(
      { _id: attempt._id, userId: user.id, status: "in_progress", expiresAt: { $gt: now } },
      { $set: { [`answers.${Number(body.questionIndex)}`]: Number(body.answerIndex) } },
      { new: true },
    );
    if (!updated) return NextResponse.json({ error: "Exam time has ended" }, { status: 409 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
