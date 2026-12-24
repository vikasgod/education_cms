import mongoose from "mongoose";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { connectDB } from "@/lib/db";
import { createMetadata } from "@/lib/seo";
import { getImageSrc } from "@/lib/image-url";
import { Testimonial } from "@/models/Testimonial";

export const dynamic = "force-dynamic";

async function getTecherMember(memberId: string) {
  if (!mongoose.isValidObjectId(memberId)) return null;
  await connectDB();
  return Testimonial.findOne({ _id: memberId, active: true }).lean();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ memberId: string }>;
}): Promise<Metadata> {
  const { memberId } = await params;
  const member: any = await getTecherMember(memberId);
  if (!member) {
    return createMetadata({
      title: "Team Member Not Found",
      description: "The requested LearnHub team profile could not be found.",
      path: `/teacher/${memberId}`,
      noIndex: true,
    });
  }

  return createMetadata({
    title: `${member.name} | Our Teacher`,
    description: String(member.message || `${member.name} at LearnHub`).slice(0, 160),
    path: `/teacher/${memberId}`,
    image: member.imageUrl ? getImageSrc(member.imageUrl) : undefined,
  });
}

export default async function TeamMemberDetails({
  params,
}: {
  params: Promise<{ memberId: string }>;
}) {
  const { memberId } = await params;
  const member: any = await getTecherMember(memberId);
  if (!member) notFound();

  const skills = Array.isArray(member.skills) ? member.skills : [];

  return (
    <main className="container team-detail-page">
      <Link href="/teacher" className="team-back-link">← Back to our teacher</Link>
      <article className="team-detail-card">
        <div className="team-detail-identity">
          {member.imageUrl ? (
            <img className="team-detail-avatar" src={getImageSrc(member.imageUrl)} alt={member.name} />
          ) : (
            <span className="team-detail-avatar team-avatar--fallback" aria-hidden="true">
              {String(member.name || "T").charAt(0).toUpperCase()}
            </span>
          )}
          <div>
            <p className="team-eyebrow">OUR TEACHER</p>
            <h1>{member.name}</h1>
            {member.role && <p className="team-detail-role">{member.role}</p>}
          </div>
        </div>

        {member.message && (
          <section className="team-detail-section">
            <h2>Introduction</h2>
            <p>{member.message}</p>
          </section>
        )}
        {member.qualification && (
          <section className="team-detail-section">
            <h2>Qualification</h2>
            <p>{member.qualification}</p>
          </section>
        )}
        {skills.length > 0 && (
          <section className="team-detail-section">
            <h2>Skills</h2>
            <ul className="team-skills">
              {skills.map((skill: string, index: number) => <li key={`${index}-${skill}`}>{skill}</li>)}
            </ul>
          </section>
        )}
      </article>
    </main>
  );
}
