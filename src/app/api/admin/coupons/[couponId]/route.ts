import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { Coupon } from "@/models/Coupon";
import { requireAdmin } from "@/lib/auth";
import { errorResponse } from "@/lib/http";
import { couponSchema } from "@/lib/validators";

type RouteContext = { params: Promise<{ couponId: string }> };

export async function PUT(req: NextRequest, { params }: RouteContext) {
  try {
    await requireAdmin();
    const { couponId } = await params;
    if (!mongoose.isValidObjectId(couponId)) {
      return NextResponse.json({ error: "Invalid coupon ID" }, { status: 400 });
    }
    const body = couponSchema.parse(await req.json());
    await connectDB();
    const { expiresAt, maxUses, ...fields } = body;
    const setFields: Record<string, unknown> = { ...fields };
    const unsetFields: Record<string, 1> = {};
    if (expiresAt) setFields.expiresAt = expiresAt;
    else unsetFields.expiresAt = 1;
    if (maxUses) setFields.maxUses = maxUses;
    else unsetFields.maxUses = 1;

    const update = Object.keys(unsetFields).length
      ? { $set: setFields, $unset: unsetFields }
      : { $set: setFields };
    const coupon = await Coupon.findByIdAndUpdate(couponId, update, { new: true, runValidators: true });
    if (!coupon) return NextResponse.json({ error: "Coupon not found" }, { status: 404 });
    return NextResponse.json(coupon);
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      return NextResponse.json({ error: "A coupon with this code already exists." }, { status: 409 });
    }
    return errorResponse(error);
  }
}

export async function DELETE(_req: NextRequest, { params }: RouteContext) {
  try {
    await requireAdmin();
    const { couponId } = await params;
    if (!mongoose.isValidObjectId(couponId)) {
      return NextResponse.json({ error: "Invalid coupon ID" }, { status: 400 });
    }
    await connectDB();
    const coupon = await Coupon.findByIdAndDelete(couponId);
    if (!coupon) return NextResponse.json({ error: "Coupon not found" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
