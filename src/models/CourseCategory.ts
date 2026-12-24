import { Schema, models, model } from "mongoose";

const CourseCategorySchema = new Schema({
  name: { type: String, required: true },
  key: { type: String, required: true, unique: true },
  imageUrl: { type: String, default: "" },
}, { timestamps: true });

export const CourseCategory = models.CourseCategory || model("CourseCategory", CourseCategorySchema);
