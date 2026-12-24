import Link from "next/link";
import { connectDB } from "@/lib/db";
import { Course } from "@/models/Course";
import { Teacher } from "@/models/Teacher";
import { CourseReview } from "@/models/CourseReview";
import { getImageSrc } from "@/lib/image-url";
import TeacherCarousel from "@/components/TeacherCarousel";
import ReviewCarousel from "@/components/ReviewCarousel";
import type { Metadata } from "next";
import { createMetadata } from "@/lib/seo";

export const metadata: Metadata = createMetadata({
  title: "Learn Practical Skills Online",
  description: "Explore expert-led courses, learn at your own pace and earn certificates with LearnHub.",
  path: "/",
});
export const dynamic = "force-dynamic";

export default async function Home() {
  let courses: any[] = [];
  let teacherMembers: any[] = [];
  let studentReviews: any[] = [];

  try {
    await connectDB();
    [courses, teacherMembers, studentReviews] = await Promise.all([
      Course.find({ published: true }).sort({ createdAt: -1 }).limit(3).lean(),
      Teacher.find({ active: true }).select("name role message imageUrl").sort({ createdAt: -1 }).limit(12).lean(),
      CourseReview.find().sort({ createdAt: -1 }).limit(10).populate("userId", "name").populate("courseId", "title slug").lean(),
    ]);
  } catch {
    courses = [];
    teacherMembers = [];
    studentReviews = [];
  }

  return (
    <main>
      <section style={{ background: "linear-gradient(115deg,#14213d,#3157d5)", color: "white", padding: "90px 0" }}>
        <div className="container">
          <p style={{ color: "#cbd8ff", fontWeight: 700 }}>YOUR LEARNING JOURNEY STARTS HERE</p>
          <h1 style={{ fontSize: "clamp(38px,6vw,64px)", maxWidth: 760, lineHeight: 1.08, margin: "15px 0" }}>
            Learn Today, <span style={{ color: "#9fc3ff" }}>Lead Tomorrow.</span>
          </h1>
          <p style={{ fontSize: 18, maxWidth: 620, lineHeight: 1.7, color: "#e0e8ff" }}>
            Build practical skills with expert-led courses, learn at your own pace and earn certificates.
          </p>
          <div style={{ display: "flex", gap: 12, marginTop: 28 }}>
            <Link className="btn" href="/courses">Explore Courses</Link>
            <Link className="btn secondary" href="/register">Join for Free</Link>
          </div>
        </div>
      </section>

      <section className="container" style={{ padding: "65px 0" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <p style={{ color: "#3157d5", fontWeight: 700 }}>POPULAR LEARNING</p>
            <h2 style={{ fontSize: 34, margin: "5px 0 25px" }}>Explore our courses</h2>
          </div>
          <Link href="/courses">View all →</Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {courses.map((course: any) => (
            <article className="card" key={String(course._id)}>
              <img src={course.imageUrl} alt={course.title} style={{ width: "100%", height: 170, objectFit: "cover", borderRadius: 10 }} />
              <h3 style={{ fontSize: 20, fontWeight: 800 }}>{course.title}</h3>
              <p style={{ color: "#667085", lineHeight: 1.6 }}>{course.description.slice(0, 110)}...</p>
              <b>₹{course.discountedPrice}</b>
              <div style={{ marginTop: 15 }}>
                <Link className="btn" href={`/courses/${course.slug}`}>View course</Link>
              </div>
            </article>
          ))}
          {courses.length === 0 && <p className="card">Courses will appear here once the admin publishes them.</p>}
        </div>
      </section>

      <TeacherCarousel
        members={teacherMembers.map((member: any) => ({
          id: String(member._id),
          name: member.name || "LearnHub team member",
          role: member.role || "",
          bio: member.message || "",
          imageUrl: member.imageUrl ? getImageSrc(member.imageUrl) : "",
        }))}
      />
      {studentReviews.length > 0 && (
        <section className="container" style={{ padding: "20px 0 65px" }}>
          <ReviewCarousel
            reviews={studentReviews.map((review: any) => ({
              id: String(review._id),
              studentName: review.userId?.name || "Student",
              courseTitle: review.courseId?.title || "LearnHub course",
              courseHref: review.courseId?.slug ? `/courses/${review.courseId.slug}` : undefined,
              rating: review.rating,
              comment: review.comment,
            }))}
          />
        </section>
      )}
    </main>
  );
}
