import mongoose, { Schema, models, model } from "mongoose";
const BlogSchema = new Schema({
  title: String,
  slug: { type: String, unique: true },
  excerpt: String,
  content: String,
  authorName: String,
  categoryId: { type: Schema.Types.ObjectId, ref: "BlogCategory", default: null },
  imageUrl: String,
  published: { type: Boolean, default: false },
}, { timestamps: true });
export const Blog = models.Blog || model("Blog", BlogSchema);
