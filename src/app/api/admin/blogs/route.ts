import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Blog } from "@/models/Blog";
import { BlogCategory } from "@/models/BlogCategory";
import { requireAdmin } from "@/lib/auth";
import { errorResponse } from "@/lib/http";
import { blogSchema } from "@/lib/validators";

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    await connectDB();
    const requestedPage = Number(req.nextUrl.searchParams.get("page") || "1");
    const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
    const limit = 10;
    const [items, total] = await Promise.all([
      Blog.find().sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      Blog.countDocuments(),
    ]);
    return NextResponse.json({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)), limit });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = blogSchema.parse(await req.json());
    await connectDB();
    if (body.categoryId && !await BlogCategory.exists({ _id: body.categoryId })) {
      return NextResponse.json({ error: "Select an existing blog category." }, { status: 400 });
    }
    const item = await Blog.create(body);
    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      return NextResponse.json({ error: "A blog with this slug already exists." }, { status: 409 });
    }
    return errorResponse(error);
  }
}
