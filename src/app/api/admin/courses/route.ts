import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Course } from "@/models/Course";
import { CourseCategory } from "@/models/CourseCategory";
import { Teacher } from "@/models/Teacher";
import { requireAdmin } from "@/lib/auth";
import { courseSchema } from "@/lib/validators";
import { getCategoryKey } from "@/lib/course-category";
import { errorResponse } from "@/lib/http";

export async function GET() {
  try {
    await requireAdmin();
    await connectDB();
    const items = await Course.find().sort({ createdAt: -1 }).lean();
    return NextResponse.json(items);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
    const body = courseSchema.parse(await request.json());
    await connectDB();
    const categoryExists = await CourseCategory.exists({ key: getCategoryKey(body.category) });
    if (!categoryExists) {
      return NextResponse.json({ error: "Select a category from the category list." }, { status: 400 });
    }
    if (body.teacherId && !await Teacher.exists({ _id: body.teacherId })) {
      return NextResponse.json({ error: "Select a teacher from the teacher list." }, { status: 400 });
    }

    const item = await Course.create(body);
    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      return NextResponse.json({ error: "A course with this URL slug already exists." }, { status: 409 });
    }
    return errorResponse(error);
  }
}
