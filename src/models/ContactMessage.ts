import { model, models, Schema } from "mongoose";

const schema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  message: { type: String, required: true },
  confirmationSentAt: Date,
}, { timestamps: true });

schema.index({ createdAt: -1, _id: -1 });
schema.index({ email: 1, createdAt: -1 });

export const ContactMessage = models.ContactMessage || model("ContactMessage", schema);
