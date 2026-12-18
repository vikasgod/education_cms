import mongoose, { Schema, models, model } from "mongoose";
import "@/models/Course";
import "@/models/User";

const OrderSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true },
  amount: { type: Number, required: true }, couponCode: String,
  status: { type: String, enum: ["created", "paid", "failed"], default: "created" },
  razorpayOrderId: String, razorpayPaymentId: String
}, { timestamps: true });
export const Order = models.Order || model("Order", OrderSchema);
