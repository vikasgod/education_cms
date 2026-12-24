import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import mongoose from "mongoose";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Order } from "@/models/Order";
import { Course } from "@/models/Course";
import { Exam } from "@/models/Exam";
import { Progress } from "@/models/Progress";
import { getYouTubeVideoId } from "@/lib/youtube";
import CourseStudyFlow from "@/components/CourseStudyFlow";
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

  const [course, progress, exam] = await Promise.all([
    Course.findById(courseId)
      .select("title description videoUrl pdfUrl imageUrl category level language duration learningOutcomes topics requirements targetAudience")
      .lean<{
        title: string;
        description: string;
        videoUrl: string;
        pdfUrl?: string;
        imageUrl: string;
        category?: string;
        level?: string;
        language?: string;
        duration?: string;
        learningOutcomes?: string[];
        topics?: string[];
        requirements?: string[];
        targetAudience?: string[];
      }>(),
    Progress.exists({ userId: session.id, courseId, videoKey: courseId, completed: true }),
    Exam.findOne({ courseId, active: true }).sort({ updatedAt: -1 }).select("_id questions").lean<{ _id: unknown; questions: unknown[] }>(),
  ]);
  if (!course) notFound();

  const videoId = getYouTubeVideoId(course.videoUrl);

  return (
    <main className="container" style={{ maxWidth: 1000, padding: "55px 20px" }}>
      <Link href="/dashboard" style={{ color: "#3157d5", fontWeight: 700 }}>← My profile</Link>
      <header style={{ margin: "22px 0 26px" }}>
        <p style={{ color: "#3157d5", fontWeight: 800, letterSpacing: 1, fontSize: 13, marginBottom: 8 }}>YOUR COURSE</p>
        <h1 style={{ fontSize: 38, lineHeight: 1.15, margin: 0 }}>{course.title}</h1>
        <p style={{ color: "#667085", lineHeight: 1.7 }}>{course.description}</p>
        <p style={{ color: "#475467" }}>
          {[course.category, course.level, course.language, course.duration].filter(Boolean).join(" · ")}
        </p>
      </header>

      <CourseStudyFlow
        courseId={courseId}
        title={course.title}
        videoId={videoId}
        posterUrl={course.imageUrl}
        pdfUrl={course.pdfUrl}
        examId={exam && exam.questions.length === 10 ? String(exam._id) : null}
        initiallyComplete={Boolean(progress)}
      />

      <section className="card" style={{ marginTop: 20 }}>
        <h2 style={{ marginTop: 0 }}>Course information</h2>
        {course.learningOutcomes?.length ? <><h3>What you will learn</h3><ul>{course.learningOutcomes.map((item, index) => <li key={`outcome-${index}`}>{item}</li>)}</ul></> : null}
        {course.topics?.length ? <><h3>Topics covered</h3><ul>{course.topics.map((item, index) => <li key={`topic-${index}`}>{item}</li>)}</ul></> : null}
        {course.requirements?.length ? <><h3>Prerequisites</h3><ul>{course.requirements.map((item, index) => <li key={`requirement-${index}`}>{item}</li>)}</ul></> : null}
        {course.targetAudience?.length ? <><h3>Who this course is for</h3><ul>{course.targetAudience.map((item, index) => <li key={`audience-${index}`}>{item}</li>)}</ul></> : null}
      </section>
    </main>
  );
}
