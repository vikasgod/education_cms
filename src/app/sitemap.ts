import type { MetadataRoute } from "next";
import { connectDB } from "@/lib/db";
import { Course } from "@/models/Course";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  const routes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${baseUrl}/courses`, changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/blog`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${baseUrl}/about`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/contact`, changeFrequency: "monthly", priority: 0.6 },
  ];

  try {
    await connectDB();
    const courses: any[] = await Course.find({ published: true }).select("slug updatedAt").lean();
    for (const course of courses) {
      if (course.slug) {
        routes.push({
          url: `${baseUrl}/courses/${course.slug}`,
          lastModified: course.updatedAt ? new Date(course.updatedAt) : undefined,
          changeFrequency: "weekly",
          priority: 0.8,
        });
      }
    }
  } catch {}

  return routes;
}
