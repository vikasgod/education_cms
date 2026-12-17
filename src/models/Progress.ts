import mongoose, { Schema, models, model } from "mongoose";
const ProgressSchema = new Schema({ userId: { type: Schema.Types.ObjectId, ref: "User" }, courseId: { type: Schema.Types.ObjectId, ref: "Course" }, videoKey: String, completed: { type: Boolean, default: false } }, { timestamps: true });
ProgressSchema.index({ userId: 1, courseId: 1, videoKey: 1 }, { unique: true });
export const Progress = models.Progress || model("Progress", ProgressSchema);
