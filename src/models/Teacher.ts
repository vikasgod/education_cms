import mongoose, { Schema, models, model } from "mongoose";
const TeacherSchema = new Schema({
  name: String,
  role: String,
  message: String,
  qualification: { type: String, default: "" },
  skills: { type: [String], default: [] },
  imageUrl: String,
  rating: { type: Number, min: 1, max: 5, default: 5 },
  active: { type: Boolean, default: true },
}, { timestamps: true });
export const Teacher = models.Teacher || model("Teacher", TeacherSchema);
