"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

export type TeacherMember = {
  id: string;
  name: string;
  role: string;
  bio: string;
  imageUrl: string;
};

function TeacherCard({ member, position }: {
  member: TeacherMember;
  position: "left" | "center" | "right";
}) {
  return (
    <article
      className={`team-card team-card--${position}`}
      aria-label={`Profile of ${member.name}`}
    >
      {member.imageUrl ? (
        <img className="team-avatar" src={member.imageUrl} alt={member.name} />
      ) : (
        <span className="team-avatar team-avatar--fallback" aria-hidden="true">
          {member.name.charAt(0).toUpperCase()}
        </span>
      )}
      <div className="team-card-content">
        <p className="team-eyebrow">OUR TEACHER</p>
        <h3>{member.name}</h3>
        {member.role && <p className="team-role">{member.role}</p>}
        {member.bio && <p className="team-bio">{member.bio}</p>}
      </div>
    </article>
  );
}

export default function TeamCarousel({ members }: { members: TeacherMember[] }) {
  const [activeIndex, setActiveIndex] = useState(members.length > 2 ? 1 : 0);

  if (members.length === 0) {
    return (
      <section className="team-section" id="our-team">
        <div className="container team-section-inner">
          <h2>Meet our Teacher</h2>
          <p>Our teacher profiles are coming soon.</p>
        </div>
      </section>
    );
  }

  const visibleMembers: Array<{ member: TeacherMember; position: "left" | "center" | "right" }> =
    members.length === 1
      ? [{ member: members[0], position: "center" }]
      : members.length === 2
        ? [
            { member: members[activeIndex % 2], position: "center" },
            { member: members[(activeIndex + 1) % 2], position: "right" },
          ]
        : [
            { member: members[(activeIndex - 1 + members.length) % members.length], position: "left" },
            { member: members[activeIndex], position: "center" },
            { member: members[(activeIndex + 1) % members.length], position: "right" },
          ];

  function move(direction: -1 | 1) {
    setActiveIndex((current) => (current + direction + members.length) % members.length);
  }

  return (
    <section className="team-section" id="our-team">
      <div className="container team-section-inner">
        <header className="team-heading">
          <p className="team-heading-eyebrow">THE PEOPLE BEHIND LEARNHUB</p>
          <h2>Meet our teacher</h2>
          <p>Get to know the people who guide and support your learning journey.</p>
        <Link className="team-more-button text-center" href="/teacher">Explore more</Link>
        </header>

        <div className="team-carousel" role="region" aria-roledescription="carousel" aria-label="Our teacher">
          <div className="team-stage" aria-live="polite">
            {visibleMembers.map(({ member, position }) => (
              <TeacherCard key={`${position}-${member.id}`} member={member} position={position} />
            ))}
          </div>
          {members.length > 1 && (
            <div className="team-controls">
              <button type="button" className="team-arrow" onClick={() => move(-1)} aria-label="Previous team member">
                <ChevronLeft size={20} />
              </button>
              <div className="team-dots" aria-label="Choose a team member">
                {members.map((member, index) => (
                  <button
                    key={member.id}
                    type="button"
                    className={`team-dot${index === activeIndex ? " active" : ""}`}
                    onClick={() => setActiveIndex(index)}
                    aria-label={`Show team member ${index + 1} of ${members.length}`}
                    aria-current={index === activeIndex ? "true" : undefined}
                  />
                ))}
              </div>
              <button type="button" className="team-arrow" onClick={() => move(1)} aria-label="Next team member">
                <ChevronRight size={20} />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
