import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import mongoose from "mongoose";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Order } from "@/models/Order";
import { Course } from "@/models/Course";
import { Exam } from "@/models/Exam";
import { Progress } from "@/models/Progress";
import { CourseReview } from "@/models/CourseReview";
import { getYouTubeVideoId } from "@/lib/youtube";
import CourseStudyFlow from "@/components/CourseStudyFlow";
import { BookOpenCheck, ClipboardCheck, ListChecks, UsersRound } from "lucide-react";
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

  const [course, progress, exam, review] = await Promise.all([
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
    CourseReview.findOne({ courseId, userId: session.id }).select("rating comment").lean<{ rating: number; comment: string } | null>(),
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
        initialReview={review ? { rating: review.rating, comment: review.comment } : null}
      />

      <section className="card" style={{ marginTop: 24, padding: 0, overflow: "hidden" }}>
        <header style={{ padding: "26px 28px 22px", borderBottom: "1px solid var(--border)", background: "var(--surface-raised)" }}>
          <p style={{ display: "flex", alignItems: "center", gap: 8, margin: "0 0 8px", color: "var(--primary)", fontSize: 12, fontWeight: 800, letterSpacing: 1.1 }}>
            <BookOpenCheck size={16} /> YOUR LEARNING ROADMAP
          </p>
          <h2 style={{ margin: 0, fontSize: 26 }}>Course information</h2>
          <p style={{ margin: "8px 0 0", color: "var(--muted)", lineHeight: 1.6 }}>
            See what you will learn, the topics covered, and how to get the most from this course.
          </p>
        </header>

        <div style={{ display: "grid", gap: 18, padding: 22 }}>
          {course.learningOutcomes?.length ? (
            <section style={{ border: "1px solid var(--border)", borderRadius: 14, padding: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
                <span style={{ display: "grid", placeItems: "center", width: 42, height: 42, borderRadius: 12, background: "var(--page-bg)", color: "var(--primary)" }}>
                  <ClipboardCheck size={21} />
                </span>
                <div>
                  <h3 style={{ margin: 0, fontSize: 18 }}>What you will learn</h3>
                  <p style={{ margin: "4px 0 0", color: "var(--muted)", fontSize: 13 }}>{course.learningOutcomes.length} learning outcomes</p>
                </div>
              </div>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-3" style={{ listStyle: "none", padding: 0, margin: 0 }}>
                {course.learningOutcomes.map((item, index) => (
                  <li key={`outcome-${index}`} style={{ display: "flex", alignItems: "flex-start", gap: 10, padding: 13, borderRadius: 10, background: "var(--page-bg)", lineHeight: 1.55 }}>
                    <span aria-hidden="true" style={{ display: "grid", placeItems: "center", flex: "0 0 22px", height: 22, borderRadius: "50%", background: "var(--surface)", color: "var(--primary)", fontSize: 12, fontWeight: 800 }}>{index + 1}</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {course.topics?.length ? (
            <section style={{ border: "1px solid var(--border)", borderRadius: 14, padding: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
                <span style={{ display: "grid", placeItems: "center", width: 42, height: 42, borderRadius: 12, background: "var(--page-bg)", color: "var(--primary)" }}>
                  <ListChecks size={21} />
                </span>
                <div>
                  <h3 style={{ margin: 0, fontSize: 18 }}>Topics covered</h3>
                  <p style={{ margin: "4px 0 0", color: "var(--muted)", fontSize: 13 }}>{course.topics.length} topics in this course</p>
                </div>
              </div>
              <ol className="grid grid-cols-1 sm:grid-cols-2 gap-3" style={{ listStyle: "none", padding: 0, margin: 0 }}>
                {course.topics.map((item, index) => (
                  <li key={`topic-${index}`} style={{ display: "flex", alignItems: "center", gap: 12, minHeight: 52, padding: "10px 13px", borderRadius: 10, background: "var(--page-bg)" }}>
                    <span style={{ color: "var(--primary)", fontSize: 12, fontWeight: 800, letterSpacing: 0.4 }}>{String(index + 1).padStart(2, "0")}</span>
                    <span style={{ lineHeight: 1.45 }}>{item}</span>
                  </li>
                ))}
              </ol>
            </section>
          ) : null}

          {(course.requirements?.length || course.targetAudience?.length) ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {course.requirements?.length ? (
                <section style={{ border: "1px solid var(--border)", borderRadius: 14, padding: 20 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                    <ClipboardCheck size={19} color="var(--primary)" />
                    <h3 style={{ margin: 0, fontSize: 17 }}>Before you start</h3>
                  </div>
                  <p style={{ margin: "0 0 12px", color: "var(--muted)", fontSize: 13 }}>A few things that will help you get started.</p>
                  <ul style={{ display: "grid", gap: 9, listStyle: "none", padding: 0, margin: 0 }}>
                    {course.requirements.map((item, index) => (
                      <li key={`requirement-${index}`} style={{ display: "flex", gap: 9, lineHeight: 1.5 }}>
                        <span aria-hidden="true" style={{ color: "var(--primary)", fontWeight: 800 }}>•</span>{item}
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}
              {course.targetAudience?.length ? (
                <section style={{ border: "1px solid var(--border)", borderRadius: 14, padding: 20 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                    <UsersRound size={19} color="var(--primary)" />
                    <h3 style={{ margin: 0, fontSize: 17 }}>Who this course is for</h3>
                  </div>
                  <p style={{ margin: "0 0 12px", color: "var(--muted)", fontSize: 13 }}>This course is a good fit if you are looking to:</p>
                  <ul style={{ display: "grid", gap: 9, listStyle: "none", padding: 0, margin: 0 }}>
                    {course.targetAudience.map((item, index) => (
                      <li key={`audience-${index}`} style={{ display: "flex", gap: 9, lineHeight: 1.5 }}>
                        <span aria-hidden="true" style={{ color: "var(--primary)", fontWeight: 800 }}>•</span>{item}
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}
            </div>
          ) : null}

          {!course.learningOutcomes?.length && !course.topics?.length && !course.requirements?.length && !course.targetAudience?.length && (
            <p style={{ margin: 0, padding: 12, color: "var(--muted)", textAlign: "center" }}>Course information will be added soon.</p>
          )}
        </div>
      </section>
    </main>
  );
}
