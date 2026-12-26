import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { errorResponse } from "@/lib/http";
import { BlogCategory } from "@/models/BlogCategory";
import { Blog } from "@/models/Blog";

const nameSchema = z.string().trim().min(1).max(80).transform((name) => name.replace(/\s+/g, " "));
const categoryIdSchema = z.string().regex(/^[a-f\d]{24}$/i, "Invalid blog category.");

function categoryError(error: unknown) {
  if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
    return NextResponse.json({ error: "This blog category already exists." }, { status: 409 });
  }
  return errorResponse(error);
}

export async function GET() {
  try {
    await requireAdmin();
    await connectDB();
    const categories = await BlogCategory.find().select("name createdAt").sort({ nameKey: 1 }).lean();
    return NextResponse.json(categories);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const { name } = z.object({ name: nameSchema }).parse(await request.json());
    await connectDB();
    const category = await BlogCategory.create({ name, nameKey: name.toLowerCase() });
    return NextResponse.json({ _id: category._id, name: category.name, createdAt: category.createdAt }, { status: 201 });
  } catch (error) {
    return categoryError(error);
  }
}

export async function PUT(request: Request) {
  try {
    await requireAdmin();
    const { id, name } = z.object({ id: categoryIdSchema, name: nameSchema }).parse(await request.json());
    await connectDB();
    const category = await BlogCategory.findByIdAndUpdate(
      id, { name, nameKey: name.toLowerCase() }, { new: true, runValidators: true },
    );
    if (!category) return NextResponse.json({ error: "Blog category not found." }, { status: 404 });
    return NextResponse.json({ _id: category._id, name: category.name, createdAt: category.createdAt });
  } catch (error) {
    return categoryError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    await requireAdmin();
    const id = categoryIdSchema.parse(new URL(request.url).searchParams.get("id"));
    await connectDB();
    if (await Blog.exists({ categoryId: id })) {
      return NextResponse.json({ error: "Change or remove this category from its blogs before deleting it." }, { status: 409 });
    }
    const category = await BlogCategory.findByIdAndDelete(id);
    if (!category) return NextResponse.json({ error: "Blog category not found." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
