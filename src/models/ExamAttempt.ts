import mongoose, { Schema, models, model } from "mongoose";
const AttemptSchema = new Schema({ userId: { type: Schema.Types.ObjectId, ref: "User" }, examId: { type: Schema.Types.ObjectId, ref: "Exam" }, score: Number, total: Number, passed: Boolean, answers: [Number], certificateId: String }, { timestamps: true });
export const ExamAttempt = models.ExamAttempt || model("ExamAttempt", AttemptSchema);
