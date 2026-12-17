import mongoose, { Schema, models, model } from "mongoose";
const CouponSchema = new Schema({
  code: { type: String, required: true, unique: true, uppercase: true },
  discountType: { type: String, enum: ["percentage", "flat"], required: true },
  discountValue: { type: Number, required: true }, active: { type: Boolean, default: true },
  expiresAt: Date, maxUses: Number, usedCount: { type: Number, default: 0 }
}, { timestamps: true });
export const Coupon = models.Coupon || model("Coupon", CouponSchema);
