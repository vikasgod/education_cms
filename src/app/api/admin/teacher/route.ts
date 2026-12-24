import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Teacher } from "@/models/Teacher";
import { requireAdmin } from "@/lib/auth";
import { errorResponse } from "@/lib/http";
import { teacherSchema } from "@/lib/validators";

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    await connectDB();
    if (req.nextUrl.searchParams.get("all") === "true") {
      const teachers = await Teacher.find().select("name").sort({ name: 1 }).lean();
      return NextResponse.json(teachers);
    }
    const requestedPage = Number(req.nextUrl.searchParams.get("page") || "1");
    const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
    const limit = 10;
    const [items, total] = await Promise.all([
      Teacher.find().sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      Teacher.countDocuments(),
    ]);
    return NextResponse.json({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)), limit });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = teacherSchema.parse(await req.json());
    await connectDB();
    const item = await Teacher.create(body);
    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
