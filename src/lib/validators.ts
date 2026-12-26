import { z } from "zod";
import { getYouTubeVideoId } from "@/lib/youtube";
import { normalizeCategoryName } from "@/lib/course-category";

const courseVideoSchema = z.string().trim().refine((videoUrl) => {
  if (z.string().url().safeParse(videoUrl).success) return true;
  return /^\s*<iframe\b/i.test(videoUrl) && getYouTubeVideoId(videoUrl) !== null;
}, "Enter a valid video URL or a YouTube iframe embed");

export const courseSchema = z.object({
  title: z.string().min(3), slug: z.string().min(3), description: z.string().min(10),
  imageUrl: z.union([
    z.string().url(),
    z.string().regex(/^\/api\/uploads\/courses\/[a-f0-9-]+\.(jpg|png|webp)$/i),
  ]),
  videoUrl: courseVideoSchema, actualPrice: z.number().min(0),
  category: z.string().trim().min(2).transform(normalizeCategoryName), level: z.enum(["Beginner", "Intermediate", "Advanced", "All levels"]),
  language: z.string().trim().min(2), duration: z.string().trim().min(2),
  learningOutcomes: z.array(z.string().trim().min(2)).min(1),
  topics: z.array(z.string().trim().min(2)).min(1),
  requirements: z.array(z.string().trim().min(2)).default([]),
  targetAudience: z.array(z.string().trim().min(2)).default([]),
  discountedPrice: z.number().min(0),
  pdfUrl: z.union([
    z.string().url(),
    z.string().regex(/^\/api\/uploads\/pdfs\/[a-f0-9-]+\.pdf$/i),
    z.literal(""),
  ]).optional(),
  teacherId: z.union([z.string().regex(/^[a-f\d]{24}$/i), z.literal("")]).optional().default(""),
  published: z.boolean().default(false)
}).refine(v => v.discountedPrice <= v.actualPrice, { message: "Discounted price cannot exceed actual price" })
  .transform(({ teacherId, ...course }) => ({ ...course, teacherId: teacherId || null }));

export const courseCategorySchema = z.object({
  name: z.string().trim().min(2, "Category name must have at least 2 characters")
    .max(60, "Category name must have at most 60 characters")
    .transform(normalizeCategoryName),
  imageUrl: z.union([
    z.string().url(),
    z.literal(""),
    z.string().regex(/^\/(?:api\/)?uploads\/categories\/[a-f0-9-]+\.(jpg|png|webp)$/i),
  ]).optional().default(""),
});

export const examSchema = z.object({
  courseId: z.string().regex(/^[a-f\d]{24}$/i, "Choose a valid course"),
  questions: z.array(z.object({
    question: z.string().trim().min(5, "Question must have at least 5 characters"),
    options: z.array(z.string().trim().min(1, "Enter all four answer options")).length(4),
    correctIndex: z.number().int().min(0).max(3),
  })).length(10, "An exam must contain exactly 10 questions"),
  active: z.boolean().default(true),
});

export const blogSchema = z.object({
  title: z.string().trim().min(3, "Title must have at least 3 characters"),
  slug: z.string().trim().min(3, "Slug must have at least 3 characters"),
  excerpt: z.string().optional().default(""),
  content: z.string().trim().min(1, "Content is required"),
  authorName: z.string().trim().max(100).optional(),
  categoryId: z.string().regex(/^[a-f\d]{24}$/i, "Select a valid blog category").nullable().optional(),
  imageUrl: z.union([
    z.string().url(),
    z.literal(""),
    z.string().regex(/^\/(?:api\/)?uploads\/blogs\/[a-f0-9-]+\.(jpg|png|webp)$/i),
  ]).optional().default(""),
  published: z.boolean().default(false),
});

export const teacherSchema = z.object({
  name: z.string().trim().min(2, "Name must have at least 2 characters"),
  role: z.string().trim().optional().default(""),
  message: z.string().trim().min(1, "Introduction is required"),
  qualification: z.string().trim().max(250, "Qualification must be 250 characters or fewer").optional().default(""),
  skills: z.array(z.string().trim().min(1).max(80)).max(20).optional().default([]),
  imageUrl: z.union([
    z.string().url(),
    z.literal(""),
    z.string().regex(/^\/(?:api\/)?uploads\/testimonials\/[a-f0-9-]+\.(jpg|png|webp)$/i),
  ]).optional().default(""),
  rating: z.number().int().min(1).max(5).default(5),
  active: z.boolean().default(true),
});

export const couponSchema = z.object({
  code: z.string().trim().min(3, "Coupon code must have at least 3 characters")
    .max(40, "Coupon code must have at most 40 characters")
    .regex(/^[a-zA-Z0-9_-]+$/, "Use only letters, numbers, hyphens, and underscores")
    .transform((code) => code.toUpperCase()),
  discountType: z.enum(["percentage", "flat"]),
  discountValue: z.number().positive("Discount must be greater than zero"),
  active: z.boolean().default(true),
  expiresAt: z.string().optional().default(""),
  maxUses: z.number().int().positive().optional(),
}).superRefine((coupon, context) => {
  if (coupon.discountType === "percentage" && coupon.discountValue > 100) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ["discountValue"], message: "Percentage discount cannot exceed 100%" });
  }
  if (coupon.expiresAt && !Number.isFinite(Date.parse(coupon.expiresAt))) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ["expiresAt"], message: "Enter a valid expiry date" });
  }
}).transform(({ expiresAt, ...coupon }) => ({
  ...coupon,
  expiresAt: expiresAt ? new Date(expiresAt) : undefined,
}));
