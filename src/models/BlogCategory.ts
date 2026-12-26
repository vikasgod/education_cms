import { model, models, Schema } from "mongoose";

const schema = new Schema({
  name: { type: String, required: true },
  nameKey: { type: String, required: true, unique: true },
}, { timestamps: true });

export const BlogCategory = models.BlogCategory || model("BlogCategory", schema);
