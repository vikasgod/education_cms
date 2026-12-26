import Link from "next/link";
import { connectDB } from "@/lib/db";
import { Course } from "@/models/Course";
import { Teacher } from "@/models/Teacher";
import { CourseReview } from "@/models/CourseReview";
import { CourseCategory } from "@/models/CourseCategory";
import { getImageSrc } from "@/lib/image-url";
import TeacherCarousel from "@/components/TeacherCarousel";
import ReviewCarousel from "@/components/ReviewCarousel";
import AddToCartButton from "@/components/AddToCartButton";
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
  let categories: any[] = [];

  try {
    await connectDB();
    [courses, teacherMembers, studentReviews, categories] = await Promise.all([
      Course.find({ published: true }).sort({ createdAt: -1 }).limit(3).lean(),
      Teacher.find({ active: true }).select("name role message imageUrl").sort({ createdAt: -1 }).limit(12).lean(),
      CourseReview.find().sort({ createdAt: -1 }).limit(10).populate("userId", "name").populate("courseId", "title slug").lean(),
      CourseCategory.find().sort({ name: 1 }).select("name imageUrl").lean(),
    ]);
  } catch {
    courses = [];
    teacherMembers = [];
    studentReviews = [];
    categories = [];
  }

  return (
    <main>
      <section
        style={{
          background: "url('/landing-hero.webp') left center / cover no-repeat",
          color: "white",
          padding: "90px 0",
        }}
      >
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

      {categories.length > 0 && (
        <section className="container" style={{ padding: "0 0 65px" }}>
          <div style={{ marginBottom: 24 }}>
            <h2 style={{ fontSize: 34, margin: 0 }}>Our categories</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
            {categories.map((category: any) => (
              <Link
                key={String(category._id)}
                href={`/courses?category=${encodeURIComponent(category.name)}`}
                className="card"
                style={{ overflow: "hidden", padding: 0, transition: "transform 150ms ease, box-shadow 150ms ease" }}
              >
                {category.imageUrl ? (
                  <img src={getImageSrc(category.imageUrl)} alt={category.name} style={{ width: "100%", height: 140, display: "block", objectFit: "cover" }} />
                ) : (
                  <div style={{ height: 140, display: "grid", placeItems: "center", background: "linear-gradient(135deg,#eef3ff,#e8defa)", color: "#3157d5", fontSize: 42, fontWeight: 900 }}>
                    {category.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div style={{ padding: "15px 16px" }}>
                  <strong style={{ display: "block", fontSize: 16 }}>{category.name}</strong>
                  <span style={{ display: "block", marginTop: 5, color: "#667085", fontSize: 13 }}>Explore courses →</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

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
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <b style={{ fontSize: 20 }}>₹{course.discountedPrice}</b>
                {course.actualPrice > course.discountedPrice && (
                  <>
                    <span style={{ color: "#667085", textDecoration: "line-through", fontSize: 14 }}>₹{course.actualPrice}</span>
                    <span style={{ borderRadius: 99, background: "#ecfdf3", color: "#067647", padding: "4px 8px", fontSize: 12, fontWeight: 800 }}>
                      {Math.round(((course.actualPrice - course.discountedPrice) / course.actualPrice) * 100)}% OFF
                    </span>
                  </>
                )}
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 15 }}>
                <Link className="btn" href={`/courses/${course.slug}`}>View course</Link>
                <AddToCartButton course={{ id: String(course._id), title: course.title, slug: course.slug, imageUrl: course.imageUrl, price: course.discountedPrice }} />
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
