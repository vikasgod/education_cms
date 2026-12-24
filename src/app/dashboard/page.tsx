import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Order } from "@/models/Order";
import { User } from "@/models/User";
import Link from "next/link";
import CourseVideoPlayer from "@/components/CourseVideoPlayer";
import { getYouTubeVideoId } from "@/lib/youtube";
import type { Metadata } from "next";
import { createMetadata } from "@/lib/seo";

export const metadata: Metadata = createMetadata({
  title: "My Profile",
  description: "Manage your LearnHub profile and enrolled courses.",
  path: "/dashboard",
  noIndex: true,
});
export const dynamic = "force-dynamic";
export default async function Dashboard() {
  const s = await getSession();
  if (!s) redirect("/login");
  if (s.role === "admin") redirect("/admin");
  await connectDB();
  const user: any = await User.findById(s.id).lean();
  const orders: any[] = await Order.find({ userId: s.id })
    .populate("courseId", "title description imageUrl videoUrl")
    .sort({ createdAt: -1 })
    .lean();
  const paidOrders = orders.filter((order) => order.status === "paid");
  return (
    <main className="container" style={{ padding: "55px 0" }}>
      <h1 style={{ fontSize: 38 }}>My Profile</h1>
      <div
        className="grid grid-cols-1 md:grid-cols-3 gap-5"
        style={{ marginTop: 24 }}
      >
        <div className="card" id="profile-details" style={{ scrollMarginTop: 24 }}>
          <h3>Profile details</h3>
          <p>{user?.name}</p>
          <p>{user?.email}</p>
          <p>{user?.phone || "Phone not added"}</p>
        </div>
        <div className="card">
          <h3>My Courses</h3>
          <b style={{ fontSize: 30 }}>{paidOrders.length}</b>
          <p>Purchased courses</p>
        </div>
        <div className="card">
          <h3>My Orders</h3>
          <b style={{ fontSize: 30 }}>{orders.length}</b>
          <p>All orders</p>
        </div>
      </div>
      <h2 id="my-courses" style={{ fontSize: 26, marginTop: 35, scrollMarginTop: 24 }}>My Courses</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {paidOrders.map((o: any) => (
          <div className="card" key={String(o._id)}>
            {o.courseId ? (
              <>
                <CourseVideoPlayer
                  videoId={getYouTubeVideoId(o.courseId.videoUrl || "")}
                  title={o.courseId.title || "Course"}
                  posterUrl={o.courseId.imageUrl}
                  isSample={!getYouTubeVideoId(o.courseId.videoUrl || "")}
                />
                <p style={{ marginBottom: 6 }}>
                  Purchased: {new Date(o.createdAt).toLocaleDateString("en-IN")}
                </p>
                <p>Order amount: ₹{o.amount}</p>
                <Link
                  href={`/learn/${o.courseId._id}`}
                  style={{ color: "#3157d5", fontWeight: 700 }}
                >
                  Open course materials →
                </Link>
              </>
            ) : (
              <p>This course is no longer available.</p>
            )}
          </div>
        ))}
        {paidOrders.length === 0 && <p className="card">You have not purchased any courses yet.</p>}
      </div>
      <section id="my-orders" style={{ marginTop: 36, scrollMarginTop: 24 }}>
        <h2 style={{ fontSize: 26, marginTop: 0 }}>My Orders</h2>
        {orders.length === 0 ? (
          <p className="card">Your orders will appear here after checkout.</p>
        ) : (
          <div className="card" style={{ padding: 0, overflow: "hidden" }}>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", minWidth: 560, borderCollapse: "collapse", textAlign: "left" }}>
                <thead style={{ background: "var(--surface-raised)", color: "var(--muted)", fontSize: 12, textTransform: "uppercase" }}>
                  <tr>
                    <th style={{ padding: "13px 16px" }}>Course</th>
                    <th style={{ padding: "13px 16px" }}>Date</th>
                    <th style={{ padding: "13px 16px" }}>Amount</th>
                    <th style={{ padding: "13px 16px" }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order: any) => (
                    <tr key={String(order._id)} style={{ borderTop: "1px solid var(--border)" }}>
                      <td style={{ padding: "13px 16px", fontWeight: 700 }}>{order.courseId?.title || "Course unavailable"}</td>
                      <td style={{ padding: "13px 16px", whiteSpace: "nowrap" }}>{new Date(order.createdAt).toLocaleDateString("en-IN")}</td>
                      <td style={{ padding: "13px 16px", whiteSpace: "nowrap" }}>₹{order.amount}</td>
                      <td style={{ padding: "13px 16px", textTransform: "capitalize" }}>{order.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
