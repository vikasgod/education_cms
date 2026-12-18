import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { connectDB } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { Order } from "@/models/Order";

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    const body: unknown = await req.json();
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid payment response" }, { status: 400 });
    }
    const payment = body as Record<string, unknown>;
    const orderId = payment.razorpay_order_id;
    const paymentId = payment.razorpay_payment_id;
    const signature = payment.razorpay_signature;
    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (
      typeof orderId !== "string" ||
      typeof paymentId !== "string" ||
      typeof signature !== "string" ||
      !/^[a-f0-9]{64}$/i.test(signature) ||
      !secret
    ) {
      return NextResponse.json({ error: "Invalid payment response" }, { status: 400 });
    }

    const expected = crypto.createHmac("sha256", secret).update(`${orderId}|${paymentId}`).digest();
    const supplied = Buffer.from(signature, "hex");
    if (!crypto.timingSafeEqual(expected, supplied)) {
      return NextResponse.json({ error: "Invalid payment signature" }, { status: 400 });
    }

    await connectDB();
    const result = await Order.updateMany(
      { userId: user.id, razorpayOrderId: orderId, status: "created" },
      { status: "paid", razorpayPaymentId: paymentId },
    );
    if (result.modifiedCount === 0) {
      return NextResponse.json({ error: "Order not found or already processed" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Verification failed" },
      { status: 400 },
    );
  }
}
