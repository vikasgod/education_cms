import mongoose, { Schema, models, model } from "mongoose";
const QuestionSchema = new Schema({ question: String, options: [String], correctIndex: Number });
const ExamSchema = new Schema({ courseId: { type: Schema.Types.ObjectId, ref: "Course" }, videoKey: String, questions: [QuestionSchema], active: { type: Boolean, default: true } }, { timestamps: true });
export const Exam = models.Exam || model("Exam", ExamSchema);
