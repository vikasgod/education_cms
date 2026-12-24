import { Certificate } from "@/models/Certificate";
import { Exam } from "@/models/Exam";
import { ExamAttempt } from "@/models/ExamAttempt";

export type ExamQuestion = { question: string; options: string[]; correctIndex: number };
export type ExamRecord = { _id: unknown; questions: ExamQuestion[]; courseId: unknown; active: boolean };
export type AttemptRecord = {
  _id: unknown;
  userId: unknown;
  examId: unknown;
  status?: string;
  score?: number;
  total?: number;
  passed?: boolean;
  answers?: number[];
  questionsSnapshot?: ExamQuestion[];
  expiresAt?: Date;
  certificateId?: string;
};

export async function finalizeExamAttempt(attemptId: string) {
  const attempt = await ExamAttempt.findById(attemptId).lean<AttemptRecord>();
  if (!attempt) return null;
  if (attempt.status !== "in_progress") return attempt;

  const exam = await Exam.findById(attempt.examId).lean<ExamRecord>();
  if (!exam) return null;
  const questions = attempt.questionsSnapshot?.length ? attempt.questionsSnapshot : exam.questions;
  const answers = questions.map((_, index) => {
    const answer = attempt.answers?.[index];
    return Number.isInteger(answer) && answer! >= 0 && answer! < 4 ? answer! : -1;
  });
  const score = questions.reduce((total, question, index) => total + Number(answers[index] === question.correctIndex), 0);
  const passed = questions.length === 10 && score / questions.length >= 0.7;
  let certificateId: string | undefined;

  if (passed) {
    const certificateNo = `LH-${String(attempt._id).toUpperCase()}`;
    const certificate = await Certificate.findOneAndUpdate(
      { attemptId: attempt._id },
      {
        $setOnInsert: {
          userId: attempt.userId,
          courseId: exam.courseId,
          attemptId: attempt._id,
          certificateNo,
        },
      },
      { new: true, upsert: true, setDefaultsOnInsert: true },
    ).lean<{ _id: unknown }>();
    if (!certificate) throw new Error("Could not create certificate");
    certificateId = String(certificate._id);
  }

  const completed = await ExamAttempt.findOneAndUpdate(
    { _id: attempt._id, status: "in_progress" },
    {
      $set: {
        status: "completed",
        answers,
        score,
        total: questions.length,
        passed,
        certificateId,
      },
    },
    { new: true },
  ).lean<AttemptRecord>();

  return completed || await ExamAttempt.findById(attempt._id).lean<AttemptRecord>();
}

export function serializeExamAttempt(exam: ExamRecord, attempt: AttemptRecord | null) {
  const questions = attempt?.questionsSnapshot?.length ? attempt.questionsSnapshot : exam.questions;
  const completed = Boolean(attempt && attempt.status !== "in_progress");
  return {
    examId: String(exam._id),
    questions: questions.map((question, index) => ({
      question: question.question,
      options: question.options,
      ...(completed ? {
        correctIndex: question.correctIndex,
        selectedIndex: attempt?.answers?.[index] ?? -1,
      } : {}),
    })),
    attempt: attempt ? {
      id: String(attempt._id),
      status: completed ? "completed" : "in_progress",
      expiresAt: attempt.expiresAt?.toISOString() || null,
      answers: attempt.answers || [],
      score: attempt.score ?? null,
      total: attempt.total ?? questions.length,
      passed: completed && Number(attempt.score) / Number(attempt.total) >= 0.7,
      certificateId: attempt.certificateId || null,
    } : null,
  };
}
