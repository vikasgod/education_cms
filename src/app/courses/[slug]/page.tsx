import { notFound } from "next/navigation";
import { connectDB } from "@/lib/db";
import { Course } from "@/models/Course";
import { CourseReview } from "@/models/CourseReview";
import { getSession } from "@/lib/auth";
import Link from "next/link";
import AddToCartButton from "@/components/AddToCartButton";
import CheckoutButton from "@/components/CheckoutButton";
import ReviewCarousel from "@/components/ReviewCarousel";
import type { Metadata } from "next";
import { createMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

function CourseList({ title, items }: { title: string; items?: string[] }) {
  if (!items?.length) return null;
  return (
    <section className="card">
      <h2 style={{ marginTop: 0 }}>{title}</h2>
      <ul style={{ marginBottom: 0, lineHeight: 1.9 }}>
        {items.map((item, index) => <li key={`${title}-${index}`}>{item}</li>)}
      </ul>
    </section>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  await connectDB();
  const course: any = await Course.findOne({ slug, published: true })
    .select("title description imageUrl")
    .lean();

  if (!course) {
    return createMetadata({
      title: "Course Not Found",
      description: "The requested LearnHub course could not be found.",
      path: `/courses/${slug}`,
      noIndex: true,
    });
  }

  return createMetadata({
    title: course.title,
    description: String(course.description || "").slice(0, 160),
    path: `/courses/${slug}`,
    image: course.imageUrl,
  });
}

export default async function CourseDetails({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await connectDB();
  const course: any = await Course.findOne({ slug, published: true }).populate("teacherId", "name role").lean();
  if (!course) notFound();
  const session = await getSession();
  const courseReviews: any[] = await CourseReview.find({ courseId: course._id })
    .populate("userId", "name")
    .sort({ createdAt: -1 })
    .lean();

  return (
    <main className="container" style={{ maxWidth: 1120, padding: "60px 20px" }}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10" style={{ alignItems: "start" }}>
        <div><img src={course.imageUrl} alt={course.title} style={{ width: "100%", borderRadius: 18 }} /></div>
        <div>
          <p style={{ color: "#3157d5", fontWeight: 700 }}>{course.category || "ONLINE COURSE"}</p>
          <h1 style={{ fontSize: 40, lineHeight: 1.15 }}>{course.title}</h1>
          {course.teacherId?.name && <p style={{ color: "#475467" }}>Instructor: <strong>{course.teacherId.name}</strong></p>}
          <p style={{ lineHeight: 1.8, color: "#667085" }}>{course.description}</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, color: "#475467", margin: "18px 0" }}>
            {course.level && <span className="card" style={{ padding: "8px 12px" }}>Level: {course.level}</span>}
            {course.language && <span className="card" style={{ padding: "8px 12px" }}>Language: {course.language}</span>}
            {course.duration && <span className="card" style={{ padding: "8px 12px" }}>Duration: {course.duration}</span>}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            {course.actualPrice > course.discountedPrice && (
              <s style={{ color: "#98a2b3" }}>₹{course.actualPrice}</s>
            )}
            <b style={{ fontSize: 28 }}>₹{course.discountedPrice}</b>
            {course.actualPrice > course.discountedPrice && (
              <span style={{ borderRadius: 99, background: "#ecfdf3", color: "#067647", padding: "5px 9px", fontSize: 13, fontWeight: 800 }}>
                {Math.round(((course.actualPrice - course.discountedPrice) / course.actualPrice) * 100)}% OFF
              </span>
            )}
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {session ? <CheckoutButton courseIds={[String(course._id)]} /> : <Link className="btn" href="/login">Login to purchase</Link>}
            <AddToCartButton course={{ id: String(course._id), title: course.title, slug: course.slug, imageUrl: course.imageUrl, price: course.discountedPrice }} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5" style={{ marginTop: 32 }}>
        <CourseList title="What you'll learn" items={course.learningOutcomes} />
        <CourseList title="Topics covered" items={course.topics} />
        <CourseList title="Prerequisites" items={course.requirements} />
        <CourseList title="Who this course is for" items={course.targetAudience} />
      </div>
      <section style={{ marginTop: 42 }}>
        <div className="card" style={{ maxWidth: 850, margin: "0 auto 20px" }}>
          <h2 style={{ marginTop: 0 }}>Reviews for {course.title}</h2>
          <p style={{ color: "#667085", marginBottom: 0 }}>{courseReviews.length} student {courseReviews.length === 1 ? "review" : "reviews"}</p>
        </div>
        <ReviewCarousel
          title={`${course.title} reviews`}
          reviews={courseReviews.map((review) => ({
            id: String(review._id),
            studentName: review.userId?.name || "Student",
            courseTitle: course.title,
            rating: review.rating,
            comment: review.comment,
          }))}
        />
      </section>
    </main>
  );
}
