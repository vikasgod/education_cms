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
  const orders: any[] = await Order.find({ userId: s.id, status: "paid" })
    .populate("courseId", "title description imageUrl videoUrl")
    .sort({ createdAt: -1 })
    .lean();
  return (
    <main className="container" style={{ padding: "55px 0" }}>
      <h1 style={{ fontSize: 38 }}>My Profile</h1>
      <div
        className="grid grid-cols-1 md:grid-cols-3 gap-5"
        style={{ marginTop: 24 }}
      >
        <div className="card">
          <h3>Profile details</h3>
          <p>{user?.name}</p>
          <p>{user?.email}</p>
          <p>{user?.phone || "Phone not added"}</p>
        </div>
        <div className="card">
          <h3>My Courses</h3>
          <b style={{ fontSize: 30 }}>{orders.length}</b>
          <p>Purchased courses</p>
        </div>
        <div className="card">
          <h3>My Orders</h3>
          <b style={{ fontSize: 30 }}>{orders.length}</b>
          <p>Successful payments</p>
        </div>
      </div>
      <h2 style={{ fontSize: 26, marginTop: 35 }}>My Courses</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {orders.map((o: any) => (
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
      </div>
    </main>
  );
}
