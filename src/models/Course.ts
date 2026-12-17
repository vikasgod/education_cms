import mongoose, { Schema, models, model } from "mongoose";
const CourseSchema = new Schema({
  title: { type: String, required: true }, slug: { type: String, required: true, unique: true },
  description: { type: String, required: true }, imageUrl: { type: String, required: true },
  videoUrl: { type: String, required: true }, pdfUrl: String,
  actualPrice: { type: Number, required: true }, discountedPrice: { type: Number, required: true },
  published: { type: Boolean, default: false }
}, { timestamps: true });
export const Course = models.Course || model("Course", CourseSchema);
