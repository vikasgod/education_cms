import Link from "next/link";
import { redirect } from "next/navigation";
import AdminPagination from "@/components/AdminPagination";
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
  const page =
    Number.isSafeInteger(requestedPage) && requestedPage > 0
      ? Math.min(requestedPage, pages)
      : 1;
  const messages = await ContactMessage.find()
    .sort({ createdAt: -1, _id: -1 })
    .skip((page - 1) * pageSize)
    .limit(pageSize)
    .lean<Message[]>();

  return (
    <main
      className="container space-y-5"
      style={{ maxWidth: 1180, padding: "42px 24px 60px" }}
    >
      <Link href="/admin" className="font-bold text-brand">
        ← Admin dashboard
      </Link>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-4xl font-bold">Contact messages</h1>
        <div className="card" style={{ minWidth: 118, padding: "12px 18px" }}>
          <span className="text-sm">Total messages</span>
          <strong className="block text-2xl">{total}</strong>
        </div>
      </header>
      <section className="card min-w-0 overflow-hidden !p-0">
        {messages.length === 0 ? (
          <p className="p-5">No contact messages yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table
              className="admin-table w-full min-w-[720px] table-fixed border-collapse text-left"
              aria-label="Contact messages"
            >
              <thead>
                <tr>
                  <th scope="col" className="w-[5%] px-4 py-3">
                    Sr.No.
                  </th>
                  <th scope="col" className="w-[16%] px-4 py-3">
                    Name
                  </th>
                  <th scope="col" className="w-[23%] px-4 py-3">
                    Email
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Message
                  </th>
                  <th scope="col" className="w-[25%] px-4 py-3">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody>
                {messages.map((item, i) => (
                  <tr key={String(item._id)} className="align-top">
                    <td className="px-4 py-3">{i + 1}</td>
                    <td className="break-words px-4 py-3 font-semibold">
                      {item.name}
                    </td>
                    <td className="break-words px-4 py-3">
                      <a href={`mailto:${item.email}`} className="underline">
                        {item.email}
                      </a>
                    </td>
                    <td className="whitespace-pre-wrap break-words px-4 py-3">
                      {item.message}
                    </td>
                    <td className="space-y-1 px-4 py-3 text-sm">
                      <time dateTime={item.createdAt.toISOString()}>
                        {dateFormat.format(item.createdAt)} IST
                      </time>
                      <p>
                        {item.confirmationSentAt
                          ? "Confirmation email sent"
                          : "Confirmation email not recorded"}
                      </p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <AdminPagination
        page={page}
        pages={pages}
        total={total}
        limit={pageSize}
        itemLabel="messages"
        basePath="/admin/contact"
      />
    </main>
  );
}
