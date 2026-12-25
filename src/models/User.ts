import mongoose, { Schema, models, model } from "mongoose";
const UserSchema = new Schema({
  name: { type: String, required: true }, email: { type: String, required: true, unique: true, lowercase: true },
  passwordHash: { type: String, required: true }, phone: String, role: { type: String, enum: ["student", "admin"], default: "student" },
  active: { type: Boolean, default: true }, disconnectedAt: { type: Date, default: null }
}, { timestamps: true });
export const User = models.User || model("User", UserSchema);
