import { z } from "zod";
export const courseSchema = z.object({
  title: z.string().min(3), slug: z.string().min(3), description: z.string().min(10),
  imageUrl: z.string().url(), videoUrl: z.string().url(), actualPrice: z.number().min(0),
  discountedPrice: z.number().min(0), pdfUrl: z.string().url().optional().or(z.literal("")),
  published: z.boolean().default(false)
}).refine(v => v.discountedPrice <= v.actualPrice, { message: "Discounted price cannot exceed actual price" });
