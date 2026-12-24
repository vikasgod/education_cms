import { Schema, models, model } from "mongoose";
import "@/models/User";
import "@/models/Course";

const CourseReviewSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true, trim: true, maxlength: 1000 },
}, { timestamps: true });

CourseReviewSchema.index({ userId: 1, courseId: 1 }, { unique: true });
CourseReviewSchema.index({ courseId: 1, createdAt: -1 });

export const CourseReview = models.CourseReview || model("CourseReview", CourseReviewSchema);
