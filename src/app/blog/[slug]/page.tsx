import Link from "next/link";
import { notFound } from "next/navigation";
import ArticleContent from "@/components/ArticleContent";
import { connectDB } from "@/lib/db";
import { getImageSrc } from "@/lib/image-url";
import { Blog } from "@/models/Blog";

export const dynamic = "force-dynamic";

type PublishedArticle = {
  title: string;
  content: string;
  imageUrl?: string;
};

export default async function BlogArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await connectDB();
  const article = await Blog.findOne({ slug, published: true })
    .select("title content imageUrl")
    .lean<PublishedArticle>();

  if (!article) notFound();

  return (
    <main className="container py-12">
      <article className="mx-auto max-w-3xl space-y-6">
        <Link href="/blog">Back to articles</Link>
        <h1 className="text-4xl font-bold">{article.title}</h1>
        {article.imageUrl && (
          <img className="w-full rounded-xl" src={getImageSrc(article.imageUrl)} alt={article.title} />
        )}
        <ArticleContent content={article.content ?? ""} />
      </article>
    </main>
  );
}
