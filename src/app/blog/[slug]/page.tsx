import Link from "next/link";
import { notFound } from "next/navigation";
import ArticleContent from "@/components/ArticleContent";
import { connectDB } from "@/lib/db";
import { getImageSrc } from "@/lib/image-url";
import { Blog } from "@/models/Blog";
import { BlogCategory } from "@/models/BlogCategory";

export const dynamic = "force-dynamic";

type PublishedArticle = {
  title: string;
  content: string;
  imageUrl?: string;
  authorName?: string;
  categoryId?: { name: string } | null;
};

export default async function BlogArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await connectDB();
  const article = await Blog.findOne({ slug, published: true })
    .select("title content imageUrl authorName categoryId")
    .populate({ path: "categoryId", model: BlogCategory, select: "name" })
    .lean<PublishedArticle>();

  if (!article) notFound();

  return (
    <main className="container py-12">
      <article className="mx-auto max-w-3xl space-y-6">
        <Link href="/blog">Back to articles</Link>
        <h1 className="text-4xl font-bold">{article.title}</h1>
        {(article.authorName || article.categoryId) && (
          <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
            {article.authorName && <span>By {article.authorName}</span>}
            {article.categoryId && <span>{article.categoryId.name}</span>}
          </p>
        )}
        {article.imageUrl && (
          <img className="w-full rounded-xl" src={getImageSrc(article.imageUrl)} alt={article.title} />
        )}
        <ArticleContent content={article.content ?? ""} />
      </article>
    </main>
  );
}
