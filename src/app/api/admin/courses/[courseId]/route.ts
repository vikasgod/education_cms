import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { Course } from "@/models/Course";
import { CourseCategory } from "@/models/CourseCategory";
import { Teacher } from "@/models/Teacher";
import { requireAdmin } from "@/lib/auth";
import { errorResponse } from "@/lib/http";
import { courseSchema } from "@/lib/validators";
import { getCategoryKey } from "@/lib/course-category";

type RouteContext = { params: Promise<{ courseId: string }> };

export async function PUT(req: NextRequest, { params }: RouteContext) {
  try {
    await requireAdmin();
    const { courseId } = await params;
    if (!mongoose.isValidObjectId(courseId)) {
      return NextResponse.json({ error: "Invalid course ID" }, { status: 400 });
    }

    const body = courseSchema.parse(await req.json());
    await connectDB();
    if (!await CourseCategory.exists({ key: getCategoryKey(body.category) })) {
      return NextResponse.json({ error: "Select a category from the category list." }, { status: 400 });
    }
    if (body.teacherId && !await Teacher.exists({ _id: body.teacherId })) {
      return NextResponse.json({ error: "Select a teacher from the teacher list." }, { status: 400 });
    }
    const course = await Course.findByIdAndUpdate(courseId, body, { new: true, runValidators: true });
    if (!course) return NextResponse.json({ error: "Course not found" }, { status: 404 });
    return NextResponse.json(course);
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      return NextResponse.json({ error: "A course with this URL slug already exists." }, { status: 409 });
    }
    return errorResponse(error);
  }
}
