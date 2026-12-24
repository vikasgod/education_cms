import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { Course } from "@/models/Course";
import { CourseCategory } from "@/models/CourseCategory";
import { getCategoryKey, normalizeCategoryName } from "@/lib/course-category";
import { courseCategorySchema } from "@/lib/validators";
import { errorResponse } from "@/lib/http";

export async function GET() {
  try {
    await requireAdmin();
    await connectDB();

    const existingCourseCategories = await Course.distinct("category");
    for (const value of existingCourseCategories) {
      if (typeof value !== "string" || normalizeCategoryName(value).length < 2) continue;
      const name = normalizeCategoryName(value);
      const key = getCategoryKey(name);
      try {
        await CourseCategory.updateOne({ key }, { $setOnInsert: { name, key } }, { upsert: true });
      } catch (error) {
        if (!(typeof error === "object" && error !== null && "code" in error && error.code === 11000)) throw error;
      }
    }

    const categories = await CourseCategory.find().sort({ name: 1 }).select("name key imageUrl").lean();
    return NextResponse.json(categories);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
    const { name, imageUrl } = courseCategorySchema.parse(await request.json());
    await connectDB();
    const category = await CourseCategory.create({ name, imageUrl, key: getCategoryKey(name) });
    return NextResponse.json(category, { status: 201 });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      return NextResponse.json({ error: "This category already exists." }, { status: 409 });
    }
    return errorResponse(error);
  }
}
