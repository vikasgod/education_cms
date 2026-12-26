import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { ContactMessage } from "@/models/ContactMessage";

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
    const apiKey = process.env.RESEND_API_KEY?.trim();
    const from = process.env.CONTACT_FROM_EMAIL?.trim();
    let confirmationSent = false;

    if (apiKey && from) {
      try {
        const replyTo = process.env.CONTACT_EMAIL?.trim();
        const response = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
            "Idempotency-Key": `contact-confirmation/${submission.id}`,
          },
          body: JSON.stringify({
            from,
            to: [input.data.email],
            reply_to: replyTo || undefined,
            subject: "LearnHub received your message",
            text: "Thank you for contacting LearnHub. We received your message and will reply to this email address.",
          }),
          signal: AbortSignal.timeout(10_000),
        });
        confirmationSent = response.ok;
        if (!response.ok) console.error("Contact confirmation email rejected", response.status);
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
