"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import Link from "next/link";

export type CourseReviewItem = {
  id: string;
  studentName: string;
  courseTitle: string;
  courseHref?: string;
  rating: number;
  comment: string;
};

export default function ReviewCarousel({
  reviews,
  title = "What our students say",
}: {
  reviews: CourseReviewItem[];
  title?: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <section className="card" style={{ maxWidth: 850, margin: "0 auto", padding: 28 }}>
      <header style={{ textAlign: "center", marginBottom: 22 }}>
        <p style={{ color: "#3157d5", fontSize: 13, fontWeight: 800, letterSpacing: 1, margin: "0 0 7px" }}>STUDENT REVIEWS</p>
        <h2 style={{ margin: 0 }}>{title}</h2>
      </header>
      {reviews.length === 0 ? (
        <p style={{ color: "#667085", textAlign: "center", marginBottom: 0 }}>No reviews yet. Be the first to share your experience.</p>
      ) : (
        <>
          <article role="group" aria-roledescription="slide" aria-label={`Review ${activeIndex + 1} of ${reviews.length}`} aria-live="polite" style={{ minHeight: 150, textAlign: "center" }}>
            <div aria-label={`${reviews[activeIndex].rating} out of 5 stars`} style={{ color: "#d97706", display: "flex", justifyContent: "center", gap: 3 }}>
              {Array.from({ length: 5 }, (_, index) => (
                <Star key={index} size={18} fill={index < reviews[activeIndex].rating ? "currentColor" : "none"} />
              ))}
            </div>
            <blockquote style={{ margin: "16px auto", maxWidth: 650, lineHeight: 1.7, color: "#475467" }}>
              “{reviews[activeIndex].comment}”
            </blockquote>
            <strong>{reviews[activeIndex].studentName}</strong>
            <p style={{ margin: "5px 0 0", color: "#667085", fontSize: 14 }}>
              {reviews[activeIndex].courseHref ? (
                <Link href={reviews[activeIndex].courseHref} style={{ color: "#3157d5" }}>{reviews[activeIndex].courseTitle}</Link>
              ) : reviews[activeIndex].courseTitle}
            </p>
          </article>
          {reviews.length > 1 && (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 16, marginTop: 16 }}>
              <button type="button" className="btn secondary" aria-label="Previous review" onClick={() => setActiveIndex((index) => (index - 1 + reviews.length) % reviews.length)}>
                <ChevronLeft size={18} />
              </button>
              <span style={{ color: "#667085", fontSize: 13 }}>{activeIndex + 1} / {reviews.length}</span>
              <button type="button" className="btn secondary" aria-label="Next review" onClick={() => setActiveIndex((index) => (index + 1) % reviews.length)}>
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
