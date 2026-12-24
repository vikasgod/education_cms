import Link from "next/link";
import type { Metadata } from "next";
import { connectDB } from "@/lib/db";
import { createMetadata } from "@/lib/seo";
import { getImageSrc } from "@/lib/image-url";
import { Testimonial } from "@/models/Testimonial";

export const dynamic = "force-dynamic";

export const metadata: Metadata = createMetadata({
  title: "Our Teacher",
  description: "Meet the people who guide and support your learning journey at LearnHub.",
  path: "/teacher",
});

export default async function TeacherPage() {
  await connectDB();
  const members: any[] = await Testimonial.find({ active: true })
    .select("name role message imageUrl")
    .sort({ createdAt: -1 })
    .lean();

  return (
    <main className="container team-list-page">
      <header className="team-list-heading">
        <p className="team-eyebrow">THE PEOPLE BEHIND LEARNHUB</p>
        <h1>Meet the whole Teacher</h1>
        <p>Get to know our instructors and the people who support your learning.</p>
      </header>

      {members.length ? (
        <div className="team-list-grid">
          {members.map((member) => (
            <Link className="team-list-card" href={`/teacher/${member._id}`} key={String(member._id)}>
              {member.imageUrl ? (
                <img className="team-list-avatar" src={getImageSrc(member.imageUrl)} alt={member.name || "Team member"} />
              ) : (
                <span className="team-list-avatar team-avatar--fallback" aria-hidden="true">
                  {String(member.name || "T").charAt(0).toUpperCase()}
                </span>
              )}
              <h2>{member.name}</h2>
              {member.role && <p className="team-role">{member.role}</p>}
              {member.message && <p className="team-list-bio">{member.message}</p>}
              <span className="team-list-link">View profile →</span>
            </Link>
          ))}
        </div>
      ) : (
        <p className="card">Team profiles will appear here when published.</p>
      )}
    </main>
  );
}
