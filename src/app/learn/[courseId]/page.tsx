import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import mongoose from "mongoose";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Order } from "@/models/Order";
import { Course } from "@/models/Course";
import { getYouTubeVideoId } from "@/lib/youtube";
import CourseVideoPlayer from "@/components/CourseVideoPlayer";
import type { Metadata } from "next";
import { createMetadata } from "@/lib/seo";

export const metadata: Metadata = createMetadata({
  title: "Learn Course",
  description: "Access your purchased LearnHub course.",
  path: "/learn",
  noIndex: true,
});

export const dynamic = "force-dynamic";

export default async function Learn({ params }: { params: Promise<{ courseId: string }> }) {
  const session = await getSession();
  if (!session) redirect("/login");

  const { courseId } = await params;
  if (!mongoose.isValidObjectId(courseId)) notFound();

  await connectDB();
  const order = await Order.findOne({ userId: session.id, courseId, status: "paid" }).select("_id").lean();
  if (!order) notFound();

  const course = await Course.findById(courseId)
    .select("title description videoUrl pdfUrl imageUrl")
    .lean<{ title: string; description: string; videoUrl: string; pdfUrl?: string; imageUrl: string }>();
  if (!course) notFound();

  const videoId = getYouTubeVideoId(course.videoUrl);

  return (
    <main className="container" style={{ maxWidth: 1000, padding: "55px 20px" }}>
      <Link href="/dashboard" style={{ color: "#3157d5", fontWeight: 700 }}>← My profile</Link>
      <header style={{ margin: "22px 0 26px" }}>
        <p style={{ color: "#3157d5", fontWeight: 800, letterSpacing: 1, fontSize: 13, marginBottom: 8 }}>YOUR COURSE</p>
        <h1 style={{ fontSize: 38, lineHeight: 1.15, margin: 0 }}>{course.title}</h1>
        <p style={{ color: "#667085", lineHeight: 1.7 }}>{course.description}</p>
      </header>

      <section className="card" style={{ padding: 24 }}>
        <h2 style={{ marginTop: 0 }}>Course video</h2>
        <p style={{ color: "#667085" }}>Select the video thumbnail to play your purchased course.</p>
        <CourseVideoPlayer videoId={videoId} title={course.title} posterUrl={course.imageUrl} isSample={!videoId} />
      </section>

      <section className="card" style={{ marginTop: 20 }}>
        <h2 style={{ marginTop: 0 }}>Study PDF & assessment</h2>
        {course.pdfUrl ? (
          <a href={course.pdfUrl} target="_blank" rel="noreferrer" style={{ color: "#3157d5", fontWeight: 700 }}>Open course PDF →</a>
        ) : (
          <p>Study PDF will be added by the course administrator.</p>
        )}
        <p style={{ color: "#667085", marginBottom: 0 }}>Exam activation requires the course completion flow to be configured.</p>
      </section>
    </main>
  );
}
