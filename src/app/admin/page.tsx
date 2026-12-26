import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession, ensureAdminSeed } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Course } from "@/models/Course";
import { Blog } from "@/models/Blog";
import { Order } from "@/models/Order";
import { User } from "@/models/User";

export const dynamic = "force-dynamic";

export default async function Admin() {
  await ensureAdminSeed();
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "admin") redirect("/dashboard");

  await connectDB();
  const [courseCount, blogCount, orderCount, studentCount] = await Promise.all([
    Course.countDocuments(),
    Blog.countDocuments(),
    Order.countDocuments(),
    User.countDocuments({ role: "student" }),
  ]);
  const sections = [
    ["Courses", "/admin/courses"],
    ["Course categories", "/admin/categories"],
    ["Orders", "/admin/orders"],
    ["Coupons", "/admin/coupons"],
    ["Our Teacher", "/admin/teacher"],
    ["Students", "/admin/students"],
    ["Blogs", "/admin/blogs"],
    ["Blog Categories", "/admin/blog-categories"],
    ["Contact messages", "/admin/contact"],
  ];

  return (
    <main className="container" style={{ padding: "55px 0" }}>
      <h1 style={{ fontSize: 38 }}>Admin Dashboard</h1>
      <p>CRM: manage courses, orders, coupons, team profiles and blogs.</p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4" style={{ marginTop: 25 }}>
        {[
          ["Total courses", courseCount, "/admin/courses"],
          ["Total blogs", blogCount, "/admin/blogs"],
          ["Total orders", orderCount, "/admin/orders"],
          ["Total students", studentCount, "/admin/students"],
        ].map(([label, count, href]) => (
          <Link className="card" href={String(href)} key={String(label)}>
            <p style={{ color: "#667085", margin: 0 }}>{label}</p>
            <strong style={{ display: "block", fontSize: 34, marginTop: 8 }}>{count}</strong>
          </Link>
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4" style={{ marginTop: 20 }}>
        {sections.map(([label, href]) => (
          <Link className="card" href={href} key={href}>
            <h2 style={{ fontSize: 22 }}>{label} →</h2>
          </Link>
        ))}
      </div>
    </main>
  );
}
