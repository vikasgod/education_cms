import { z } from "zod";
import { getYouTubeVideoId } from "@/lib/youtube";

const courseVideoSchema = z.string().trim().refine((videoUrl) => {
  if (z.string().url().safeParse(videoUrl).success) return true;
  return /^\s*<iframe\b/i.test(videoUrl) && getYouTubeVideoId(videoUrl) !== null;
}, "Enter a valid video URL or a YouTube iframe embed");

export const courseSchema = z.object({
  title: z.string().min(3), slug: z.string().min(3), description: z.string().min(10),
  imageUrl: z.string().url(), videoUrl: courseVideoSchema, actualPrice: z.number().min(0),
  discountedPrice: z.number().min(0), pdfUrl: z.string().url().optional().or(z.literal("")),
  published: z.boolean().default(false)
}).refine(v => v.discountedPrice <= v.actualPrice, { message: "Discounted price cannot exceed actual price" });

export const blogSchema = z.object({
  title: z.string().trim().min(3, "Title must have at least 3 characters"),
  slug: z.string().trim().min(3, "Slug must have at least 3 characters"),
  excerpt: z.string().optional().default(""),
  content: z.string().trim().min(1, "Content is required"),
  imageUrl: z.union([
    z.string().url(),
    z.literal(""),
    z.string().regex(/^\/(?:api\/)?uploads\/blogs\/[a-f0-9-]+\.(jpg|png|webp)$/i),
  ]).optional().default(""),
  published: z.boolean().default(false),
});

export const testimonialSchema = z.object({
  name: z.string().trim().min(2, "Name must have at least 2 characters"),
  role: z.string().trim().optional().default(""),
  message: z.string().trim().min(1, "Testimonial message is required"),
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
