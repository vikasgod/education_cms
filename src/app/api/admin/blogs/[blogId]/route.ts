import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { Blog } from "@/models/Blog";
import { BlogCategory } from "@/models/BlogCategory";
import { requireAdmin } from "@/lib/auth";
import { errorResponse } from "@/lib/http";
import { blogSchema } from "@/lib/validators";

type RouteContext = { params: Promise<{ blogId: string }> };

export async function PUT(req: NextRequest, { params }: RouteContext) {
  try {
    await requireAdmin();
    const { blogId } = await params;
    if (!mongoose.isValidObjectId(blogId)) {
      return NextResponse.json({ error: "Invalid blog ID" }, { status: 400 });
    }
    const body = blogSchema.parse(await req.json());
    await connectDB();
    if (body.categoryId && !await BlogCategory.exists({ _id: body.categoryId })) {
      return NextResponse.json({ error: "Select an existing blog category." }, { status: 400 });
    }
    const item = await Blog.findByIdAndUpdate(blogId, body, { new: true, runValidators: true });
    if (!item) return NextResponse.json({ error: "Blog not found" }, { status: 404 });
    return NextResponse.json(item);
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      return NextResponse.json({ error: "A blog with this slug already exists." }, { status: 409 });
    }
    return errorResponse(error);
  }
}

export async function DELETE(_req: NextRequest, { params }: RouteContext) {
  try {
    await requireAdmin();
    const { blogId } = await params;
    if (!mongoose.isValidObjectId(blogId)) {
      return NextResponse.json({ error: "Invalid blog ID" }, { status: 400 });
    }
    await connectDB();
    const item = await Blog.findByIdAndDelete(blogId);
    if (!item) return NextResponse.json({ error: "Blog not found" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
