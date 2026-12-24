import mongoose, { Schema, models, model } from "mongoose";
const QuestionSchema = new Schema({
  question: { type: String, required: true },
  options: { type: [String], required: true },
  correctIndex: { type: Number, required: true },
}, { _id: false });
const ExamSchema = new Schema({
  courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true },
  videoKey: String,
  questions: { type: [QuestionSchema], required: true },
  active: { type: Boolean, default: true },
}, { timestamps: true });
ExamSchema.index({ courseId: 1 });
export const Exam = models.Exam || model("Exam", ExamSchema);
