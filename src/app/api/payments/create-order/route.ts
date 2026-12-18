import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import Razorpay from "razorpay";
import { connectDB } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { Course } from "@/models/Course";
import { Order } from "@/models/Order";

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    const body: unknown = await req.json();
    if (!body || typeof body !== "object" || !("courseIds" in body) || !Array.isArray(body.courseIds)) {
      return NextResponse.json({ error: "Select at least one course to purchase" }, { status: 400 });
    }

    const rawIds: unknown[] = body.courseIds;
    const courseIds = [...new Set(rawIds.filter((id): id is string => typeof id === "string"))];
    if (courseIds.length === 0 || courseIds.length !== rawIds.length || courseIds.some((id) => !mongoose.isValidObjectId(id))) {
      return NextResponse.json({ error: "One or more course selections are invalid" }, { status: 400 });
    }
    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      return NextResponse.json({ error: "Razorpay credentials are not configured" }, { status: 503 });
    }

    await connectDB();
    const courses = await Course.find({ _id: { $in: courseIds }, published: true });
    if (courses.length !== courseIds.length) {
      return NextResponse.json({ error: "One or more courses are unavailable" }, { status: 404 });
    }

    const alreadyPurchased = await Order.exists({
      userId: user.id,
      courseId: { $in: courseIds },
      status: "paid",
    });
    if (alreadyPurchased) {
      return NextResponse.json({ error: "Your cart includes a course you have already purchased" }, { status: 409 });
    }

    const amount = Math.round(courses.reduce((total, course) => total + course.discountedPrice, 0) * 100);
    if (amount < 100) {
      return NextResponse.json({ error: "The total must be at least ₹1 to use Razorpay checkout" }, { status: 400 });
    }

    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
    const razorpayOrder = await razorpay.orders.create({
      amount,
      currency: "INR",
      receipt: `lms_${Date.now()}`,
    });
    await Order.create(courses.map((course) => ({
      userId: user.id,
      courseId: course._id,
      amount: course.discountedPrice,
      razorpayOrderId: razorpayOrder.id,
      status: "created",
    })));

    return NextResponse.json({
      orderId: razorpayOrder.id,
      key: process.env.RAZORPAY_KEY_ID,
      amount,
      currency: "INR",
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to create payment" },
      { status: 400 },
    );
  }
}
