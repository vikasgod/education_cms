import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { ContactMessage } from "@/models/ContactMessage";

export const runtime = "nodejs";

const contactSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(254).toLowerCase(),
  message: z.string().trim().min(1).max(3000),
});

export async function POST(request: Request) {
  const input = contactSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) {
    return NextResponse.json({ error: "Enter a valid name, email address and message." }, { status: 400 });
  }

  try {
    await connectDB();
    const recent = await ContactMessage.exists({
      email: input.data.email,
      createdAt: { $gt: new Date(Date.now() - 60_000) },
    });
    if (recent) {
      return NextResponse.json({ error: "Please wait a minute before sending another message." }, { status: 429 });
    }

    const submission = await ContactMessage.create(input.data);
    const host = process.env.SMTP_HOST?.trim();
    const port = Number(process.env.SMTP_PORT?.trim() || "587");
    const user = process.env.SMTP_USER?.trim();
    const pass = process.env.SMTP_PASS;
    const from = process.env.CONTACT_FROM_EMAIL?.trim();
    let confirmationSent = false;

    if (host && user && pass && from && Number.isInteger(port) && port > 0 && port <= 65535) {
      try {
        const transport = nodemailer.createTransport({
          host,
          port,
          secure: port === 465,
          requireTLS: port !== 465,
          auth: { user, pass },
          connectionTimeout: 10_000,
          greetingTimeout: 10_000,
          socketTimeout: 15_000,
        });
        const info = await transport.sendMail({
          from,
          to: input.data.email,
          replyTo: process.env.CONTACT_EMAIL?.trim() || undefined,
          subject: "LearnHub received your message",
          text: "Thank you for contacting LearnHub. We received your message and will reply to this email address.",
        });
        confirmationSent = info.accepted.length > 0;
      } catch {
        console.error("Contact confirmation email request failed");
      }
    }

    if (confirmationSent) {
      await ContactMessage.updateOne({ _id: submission._id }, {
        $set: { confirmationSentAt: new Date() },
      }).catch(() => console.error("Could not record contact confirmation status"));
    }
    return NextResponse.json({ confirmationSent }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not submit your message. Please try again." }, { status: 500 });
  }
}
