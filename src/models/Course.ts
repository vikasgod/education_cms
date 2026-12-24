import mongoose, { Schema, models, model } from "mongoose";
import "@/models/Teacher";
const CourseSchema = new Schema({
  title: { type: String, required: true }, slug: { type: String, required: true, unique: true },
  description: { type: String, required: true }, imageUrl: { type: String, required: true },
  videoUrl: { type: String, required: true }, pdfUrl: String,
  category: { type: String, required: true }, level: { type: String, required: true },
  teacherId: { type: Schema.Types.ObjectId, ref: "Teacher" },
  language: { type: String, required: true }, duration: { type: String, required: true },
  learningOutcomes: { type: [String], default: [] }, topics: { type: [String], default: [] },
  requirements: { type: [String], default: [] }, targetAudience: { type: [String], default: [] },
  actualPrice: { type: Number, required: true }, discountedPrice: { type: Number, required: true },
  published: { type: Boolean, default: false }
}, { timestamps: true });
export const Course = models.Course || model("Course", CourseSchema);
