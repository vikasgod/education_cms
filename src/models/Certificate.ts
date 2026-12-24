import mongoose, { Schema, models, model } from "mongoose";
const CertificateSchema = new Schema({ userId: { type: Schema.Types.ObjectId, ref: "User" }, courseId: { type: Schema.Types.ObjectId, ref: "Course" }, attemptId: { type: Schema.Types.ObjectId, ref: "ExamAttempt" }, certificateNo: { type: String, unique: true } }, { timestamps: true });
CertificateSchema.index({ attemptId: 1 }, { unique: true, sparse: true });
export const Certificate = models.Certificate || model("Certificate", CertificateSchema);
