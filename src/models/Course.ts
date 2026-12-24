import mongoose, { Schema, models, model } from "mongoose";
const CourseSchema = new Schema({
  title: { type: String, required: true }, slug: { type: String, required: true, unique: true },
  description: { type: String, required: true }, imageUrl: { type: String, required: true },
  videoUrl: { type: String, required: true }, pdfUrl: String,
  category: { type: String, required: true }, level: { type: String, required: true },
  language: { type: String, required: true }, duration: { type: String, required: true },
  learningOutcomes: { type: [String], default: [] }, topics: { type: [String], default: [] },
  requirements: { type: [String], default: [] }, targetAudience: { type: [String], default: [] },
  actualPrice: { type: Number, required: true }, discountedPrice: { type: Number, required: true },
  published: { type: Boolean, default: false }
}, { timestamps: true });
export const Course = models.Course || model("Course", CourseSchema);
