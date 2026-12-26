import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { ContactMessage } from "@/models/ContactMessage";

type Message = {
  _id: unknown;
  name: string;
  email: string;
  message: string;
  createdAt: Date;
  confirmationSentAt?: Date;
};

const pageSize = 20;
const dateFormat = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Kolkata",
});

export default async function AdminContact({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "admin") redirect("/dashboard");

  const requestedPage = Number((await searchParams).page ?? 1);
  await connectDB();
  const total = await ContactMessage.countDocuments();
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0
    ? Math.min(requestedPage, pages)
    : 1;
  const messages = await ContactMessage.find()
    .sort({ createdAt: -1, _id: -1 })
    .skip((page - 1) * pageSize)
    .limit(pageSize)
    .lean<Message[]>();

  return (
    <main className="space-y-4 py-6">
      <h1 className="text-3xl font-bold">Contact messages</h1>
      {messages.length === 0 && <p>No contact messages yet.</p>}
      {messages.map((item) => (
        <article key={String(item._id)} className="card min-w-0 space-y-3 break-words">
          <div className="flex flex-wrap justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold">{item.name}</h2>
              <a href={`mailto:${item.email}`} className="underline">{item.email}</a>
            </div>
            <div className="text-sm">
              <time dateTime={item.createdAt.toISOString()}>{dateFormat.format(item.createdAt)} IST</time>
              <p>{item.confirmationSentAt ? "Confirmation email sent" : "Confirmation email not recorded"}</p>
            </div>
          </div>
          <p className="whitespace-pre-wrap">{item.message}</p>
        </article>
      ))}
      {pages > 1 && (
        <nav aria-label="Contact message pages" className="flex flex-wrap items-center gap-4">
          {page > 1 && <Link href={`/admin/contact?page=${page - 1}`}>Previous</Link>}
          <span>Page {page} of {pages}</span>
          {page < pages && <Link href={`/admin/contact?page=${page + 1}`}>Next</Link>}
        </nav>
      )}
    </main>
  );
}
