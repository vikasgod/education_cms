import { Schema, models, model } from "mongoose";

const CourseCategorySchema = new Schema({
  name: { type: String, required: true },
  key: { type: String, required: true, unique: true },
}, { timestamps: true });

export const CourseCategory = models.CourseCategory || model("CourseCategory", CourseCategorySchema);
