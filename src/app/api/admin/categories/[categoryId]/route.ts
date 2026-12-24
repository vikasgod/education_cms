import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { errorResponse } from "@/lib/http";
import { getCategoryKey } from "@/lib/course-category";
import { Course } from "@/models/Course";
import { CourseCategory } from "@/models/CourseCategory";
import { courseCategorySchema } from "@/lib/validators";
import { normalizeCategoryName } from "@/lib/course-category";

type RouteContext = { params: Promise<{ categoryId: string }> };

export async function PUT(request: NextRequest, { params }: RouteContext) {
  try {
    await requireAdmin();
    const { categoryId } = await params;
    if (!mongoose.isValidObjectId(categoryId)) {
      return NextResponse.json({ error: "Invalid category ID" }, { status: 400 });
    }

    const { name, imageUrl } = courseCategorySchema.parse(await request.json());
    await connectDB();
    const existing = await CourseCategory.findById(categoryId);
    if (!existing) return NextResponse.json({ error: "Category not found" }, { status: 404 });

    const oldName = String(existing.name);
    const newKey = getCategoryKey(name);
    const keyExists = await CourseCategory.exists({ _id: { $ne: categoryId }, key: newKey });
    if (keyExists) return NextResponse.json({ error: "This category already exists." }, { status: 409 });

    existing.name = normalizeCategoryName(name);
    existing.key = newKey;
    existing.imageUrl = imageUrl;
    await existing.save();

    if (oldName !== name) {
      await Course.updateMany(
        { category: oldName },
        { $set: { category: name } },
      );
    }
    return NextResponse.json(existing);
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      return NextResponse.json({ error: "This category already exists." }, { status: 409 });
    }
    return errorResponse(error);
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  try {
    await requireAdmin();
    const { categoryId } = await params;
    if (!mongoose.isValidObjectId(categoryId)) {
      return NextResponse.json({ error: "Invalid category ID" }, { status: 400 });
    }

    await connectDB();
    const category = await CourseCategory.findById(categoryId).lean<{ _id: unknown; name: string; key: string }>();
    if (!category) return NextResponse.json({ error: "Category not found" }, { status: 404 });

    const courseCategories = await Course.distinct("category");
    const assignedNames = courseCategories.filter(
      (name): name is string => typeof name === "string" && getCategoryKey(name) === category.key,
    );
    if (assignedNames.length > 0) {
      const courseCount = await Course.countDocuments({ category: { $in: assignedNames } });
      if (courseCount > 0) {
        return NextResponse.json(
          { error: `Cannot delete this category because ${courseCount} course(s) use it. Reassign them first.` },
          { status: 409 },
        );
      }
    }

    await CourseCategory.deleteOne({ _id: category._id });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
