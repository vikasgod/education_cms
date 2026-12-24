import mongoose, { Schema, models, model } from "mongoose";
const QuestionSnapshotSchema = new Schema({
  question: { type: String, required: true },
  options: { type: [String], required: true },
  correctIndex: { type: Number, required: true },
}, { _id: false });
const AttemptSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  examId: { type: Schema.Types.ObjectId, ref: "Exam", required: true },
  score: Number,
  total: Number,
  passed: Boolean,
  answers: { type: [Number], default: [] },
  questionsSnapshot: { type: [QuestionSnapshotSchema], default: [] },
  status: { type: String, enum: ["in_progress", "completed"] },
  startedAt: Date,
  expiresAt: Date,
  attemptKey: String,
  certificateId: String,
}, { timestamps: true });
AttemptSchema.index({ attemptKey: 1 }, { unique: true, sparse: true });
export const ExamAttempt = models.ExamAttempt || model("ExamAttempt", AttemptSchema);
