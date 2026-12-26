import Link from "next/link";
import { connectDB } from "@/lib/db";
import { Blog } from "@/models/Blog";
import { getImageSrc } from "@/lib/image-url";
import type { Metadata } from "next";
import { createMetadata } from "@/lib/seo";

export const metadata: Metadata = createMetadata({
  title: "Learning Blog",
  description: "Read LearnHub articles and learning resources for career and skill development.",
  path: "/blog",
});
export const dynamic = "force-dynamic";

type BlogCard = {
  _id: unknown;
  title: string;
  slug: string;
  excerpt?: string;
  imageUrl?: string;
};

export default async function BlogPage() {
  let posts: BlogCard[] = [];
  try {
    await connectDB();
    posts = await Blog.find({ published: true })
      .select("title slug excerpt imageUrl")
      .sort({ createdAt: -1 })
      .lean<BlogCard[]>();
  } catch {
    posts = [];
  }

  return (
    <main className="container py-14">
      <h1 className="text-4xl">Latest Articles</h1>
      <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
        {posts.map((post) => (
          <article className="card" key={String(post._id)}>
            {post.imageUrl && (
              <img className="h-40 w-full object-cover" src={getImageSrc(post.imageUrl)} alt={post.title} />
            )}
            <h2>
              {post.slug ? <Link href={`/blog/${encodeURIComponent(post.slug)}`}>{post.title}</Link> : post.title}
            </h2>
            <p>{post.excerpt}</p>
          </article>
        ))}
      </div>
      {posts.length === 0 && <p>No articles published yet.</p>}
    </main>
  );
}
