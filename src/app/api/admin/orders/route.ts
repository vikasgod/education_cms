import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Order } from "@/models/Order";
import { requireAdmin } from "@/lib/auth";
import { errorResponse } from "@/lib/http";

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    await connectDB();
    const requestedPage = Number(req.nextUrl.searchParams.get("page") || "1");
    const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
    const limit = 10;
    const [items, total] = await Promise.all([
      Order.find()
        .populate("userId", "name email")
        .populate("courseId", "title")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Order.countDocuments(),
    ]);
    return NextResponse.json({
      items,
      total,
      page,
      pages: Math.max(1, Math.ceil(total / limit)),
      limit,
    });
  } catch (error) {
    return errorResponse(error);
  }
}
