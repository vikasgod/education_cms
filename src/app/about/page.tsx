import type { Metadata } from "next";
import { BookOpen, GraduationCap, Presentation, Star, Target, Telescope } from "lucide-react";
import { connectDB } from "@/lib/db";
import { createMetadata } from "@/lib/seo";
import { Course } from "@/models/Course";
import { CourseReview } from "@/models/CourseReview";
import { Teacher } from "@/models/Teacher";
import { User } from "@/models/User";

export const metadata: Metadata = createMetadata({
  title: "About LearnHub",
  description: "Learn about LearnHub's practical online courses, assessments and career-ready certificates.",
  path: "/about",
});

export const dynamic = "force-dynamic";

async function getAboutStats() {
  try {
    await connectDB();
    const [students, courses, instructors, [reviews]] = await Promise.all([
      User.countDocuments({ role: "student" }),
      Course.countDocuments({ published: true }),
      Teacher.countDocuments({ active: { $ne: false } }),
      CourseReview.aggregate<{ average: number }>([
        { $group: { _id: null, average: { $avg: "$rating" } } },
      ]),
    ]);
    return { students, courses, instructors, rating: reviews?.average };
  } catch {
    return null;
  }
}

export default async function About() {
  const stats = await getAboutStats();
  const formatCount = (count?: number) => count?.toLocaleString("en-IN") ?? "—";
  const metrics = [
    { label: "Students", value: formatCount(stats?.students), icon: GraduationCap },
    { label: "Courses", value: formatCount(stats?.courses), icon: BookOpen },
    { label: "Instructors", value: formatCount(stats?.instructors), icon: Presentation },
    { label: "Ratings", value: stats?.rating != null ? `${stats.rating.toFixed(1)} / 5` : stats ? "No reviews yet" : "—", icon: Star },
  ];

  return (
    <main>
      <picture className="block">
        <source
          media="(min-width: 768px)"
          srcSet="/about-hero-desktop.webp"
          width={1774}
          height={887}
        />
        <img
          src="/about-hero-mobile.webp"
          alt="Master Math & English with expert guidance, comprehensive lessons, practice tests and a completion certificate."
          width={1024}
          height={1536}
          fetchPriority="high"
          className="block h-auto w-full"
        />
      </picture>
      <div className="container space-y-8 py-8 md:space-y-10 md:py-12">
        <h1 className="sr-only">About LearnHub</h1>
        <dl aria-label="LearnHub in numbers" className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {metrics.map(({ label, value, icon: Icon }) => (
            <div className="card flex flex-col items-center gap-2 text-center" key={label}>
              <Icon aria-hidden="true" className="text-violet-600" size={22} />
              <dt>{label}</dt>
              <dd className="text-xl font-semibold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <section className="grid items-center gap-6 md:grid-cols-2 md:gap-10">
          <img
            src="/about-story.webp"
            alt="Illustration of learners collaborating in a classroom workshop"
            className="aspect-video w-full rounded-2xl object-cover"
            loading="lazy"
          />
          <div className="space-y-3">
            <h2 className="text-3xl font-bold">Our Story</h2>
            <p className="leading-relaxed">
              LearnHub brings structured lessons, practice and assessments together so learners
              can strengthen their foundations in subjects like mathematics and English. Learners
              can check their understanding along the way and earn a certificate when they complete
              the course requirements.
            </p>
          </div>
        </section>
        <div className="grid gap-3 md:grid-cols-2">
          <section className="card space-y-3 text-center">
            <Target aria-hidden="true" className="mx-auto text-violet-600" size={24} />
            <h2 className="text-xl font-semibold">Our Mission</h2>
            <p className="leading-relaxed">
              Make practical learning easier to follow with clear lessons, guided practice and
              assessments that show learners where they stand.
            </p>
          </section>
          <section className="card space-y-3 text-center">
            <Telescope aria-hidden="true" className="mx-auto text-violet-600" size={24} />
            <h2 className="text-xl font-semibold">Our Vision</h2>
            <p className="leading-relaxed">
              Help learners build the confidence to apply what they learn in school, at work
              and in everyday life.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
