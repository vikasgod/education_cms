import type { Metadata } from "next";
import Link from "next/link";
import { Award, BookOpen, CreditCard, UserRound } from "lucide-react";
import ContactForm from "@/components/ContactForm";
import { createMetadata } from "@/lib/seo";

export const metadata: Metadata = createMetadata({
  title: "Contact LearnHub",
  description: "Contact LearnHub for questions about courses, learning plans and certificates.",
  path: "/contact",
});

const topics = [
  { label: "Courses", icon: BookOpen },
  { label: "Payments", icon: CreditCard },
  { label: "Certificates", icon: Award },
  { label: "Account access", icon: UserRound },
];

export const dynamic = "force-dynamic";

export default function Contact() {
  const supportEmail = process.env.CONTACT_EMAIL?.trim();
  const emailLink = supportEmail ? `mailto:${supportEmail}` : undefined;

  return (
    <main className="container space-y-6 py-8 md:space-y-8 md:py-12">
      <header className="space-y-2">
        <h1 className="text-4xl font-bold">Contact Us</h1>
        <p>Get in touch with LearnHub for help with your learning experience.</p>
      </header>

      <ul aria-label="Support topics" className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {topics.map(({ label, icon: Icon }) => (
          <li className="card flex flex-col items-center gap-2 text-center" key={label}>
            <Icon aria-hidden="true" className="text-violet-600" size={22} />
            {label}
          </li>
        ))}
      </ul>

      <section className="grid items-start gap-5 md:grid-cols-2 md:items-center md:gap-8">
        <img
          src="/about-story.webp"
          alt=""
          width={1200}
          height={675}
          className="aspect-video w-full rounded-2xl object-cover"
        />
        <div className="card space-y-4">
          <h2 className="text-2xl font-semibold">Send us a message</h2>
          <ContactForm />
          {emailLink && (
            <p className="text-sm">
              Or email <a href={emailLink} className="break-words underline">{supportEmail}</a>.
            </p>
          )}
        </div>
      </section>

      <div className="grid gap-3 md:grid-cols-2">
        <Link href="/courses" className="card flex flex-col items-center gap-2 text-center">
          <BookOpen aria-hidden="true" className="text-violet-600" size={22} />
          <span className="font-semibold">Browse courses</span>
        </Link>
        <Link href="/dashboard" className="card flex flex-col items-center gap-2 text-center">
          <UserRound aria-hidden="true" className="text-violet-600" size={22} />
          <span className="font-semibold">Student dashboard</span>
        </Link>
      </div>
    </main>
  );
}
