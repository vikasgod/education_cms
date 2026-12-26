import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, CalendarDays, Search, Tag, UserRound } from "lucide-react";
import { connectDB } from "@/lib/db";
import { getImageSrc } from "@/lib/image-url";
import { createMetadata } from "@/lib/seo";
import { Blog } from "@/models/Blog";
import { BlogCategory } from "@/models/BlogCategory";

export const metadata: Metadata = createMetadata({
  title: "Learning Blog",
  description: "Read LearnHub articles and learning resources for career and skill development.",
  path: "/blog",
});
export const dynamic = "force-dynamic";

type BlogCard = {
  _id: unknown;
  title: string;
  slug?: string;
  excerpt?: string;
  imageUrl?: string;
  authorName?: string;
  categoryId?: { name: string } | null;
  createdAt?: Date;
};

type Category = { _id: unknown; name: string };
const pageSize = 6;
const dateFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" });
const pill = "inline-flex min-h-10 items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold";
const activePill = "border-violet-700 bg-violet-700 !text-white";
const inactivePill = "border-violet-300/60 hover:bg-violet-500/10";

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; page?: string }>;
}) {
  const params = await searchParams;
  const search = typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const categoryId = typeof params.category === "string" && /^[a-f\d]{24}$/i.test(params.category)
    ? params.category
    : "";
  const requestedPage = Number(params.page ?? 1);
  let categories: Category[] = [];
  let posts: BlogCard[] = [];
  let pages = 1;
  let page = 1;
  let loadFailed = false;

  function blogUrl(category: string, target = 1) {
    const query = new URLSearchParams();
    if (category) query.set("category", category);
    if (search) query.set("q", search);
    if (target > 1) query.set("page", String(target));
    return query.size ? "/blog?" + query.toString() : "/blog";
  }

  try {
    await connectDB();
    const term = search ? new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i") : null;
    const filter = {
      published: true,
      ...(categoryId && { categoryId }),
      ...(term && { $or: [{ title: term }, { excerpt: term }, { authorName: term }] }),
    };
    const [savedCategories, total] = await Promise.all([
      BlogCategory.find().select("name").sort({ nameKey: 1 }).lean<Category[]>(),
      Blog.countDocuments(filter),
    ]);
    categories = savedCategories;
    pages = Math.max(1, Math.ceil(total / pageSize));
    page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? Math.min(requestedPage, pages) : 1;
    posts = await Blog.find(filter)
      .select("title slug excerpt imageUrl authorName categoryId createdAt")
      .populate({ path: "categoryId", model: BlogCategory, select: "name" })
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .lean<BlogCard[]>();
  } catch {
    loadFailed = true;
  }

  const firstPage = Math.max(1, Math.min(page - 2, pages - 4));
  const pageNumbers = Array.from({ length: Math.min(5, pages) }, (_, index) => firstPage + index);

  return (
    <main>
      <header className="blog-hero overflow-hidden bg-[#f2e9fb] bg-[url('/blog-hero.webp')] bg-bottom bg-no-repeat [background-size:100%_auto] md:bg-cover md:bg-center">
        <div className="container flex min-h-[280px] items-start pt-8 pb-[28vw] md:min-h-[clamp(280px,30vw,440px)] md:items-center md:py-10">
          <div className="space-y-3 md:w-1/2">
            <h1 className="text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
              Insights, Tips &amp; <span className="text-violet-700">Resources</span>
            </h1>
            <p className="max-w-xl text-base leading-relaxed sm:text-lg">
              Explore articles, tutorials and guides to improve your learning and stay ahead.
            </p>
          </div>
        </div>
      </header>

      <section aria-label="Published articles" className="container space-y-8 py-8 md:py-10">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <nav aria-label="Blog categories" className="flex min-w-0 flex-wrap gap-2">
            <Link href={blogUrl("")} aria-current={!categoryId ? "page" : undefined} className={pill + " " + (!categoryId ? activePill : inactivePill)}>
              All Blogs
            </Link>
            {categories.map((category) => {
              const id = String(category._id);
              return (
                <Link key={id} href={blogUrl(id)} aria-current={id === categoryId ? "page" : undefined} className={pill + " " + (id === categoryId ? activePill : inactivePill)}>
                  <Tag size={16} aria-hidden="true" /> {category.name}
                </Link>
              );
            })}
          </nav>
          <form action="/blog" role="search" className="flex w-full items-center gap-2 sm:max-w-xs">
            {categoryId && <input type="hidden" name="category" value={categoryId} />}
            <input
              key={search}
              type="search"
              name="q"
              aria-label="Search blogs"
              placeholder="Search blogs..."
              defaultValue={search}
              maxLength={100}
              className="min-w-0 flex-1 !rounded-full"
            />
            <button type="submit" className="btn secondary !rounded-full" aria-label="Search blogs"><Search size={18} aria-hidden="true" /></button>
          </form>
        </div>

        {loadFailed ? (
          <p role="status" className="card">Could not load articles. Please try again.</p>
        ) : posts.length === 0 ? (
          <p className="card">{search || categoryId ? "No articles match your filters." : "No articles published yet."}</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <article key={String(post._id)} className="card flex min-w-0 flex-col overflow-hidden !rounded-2xl !p-0">
                <div className="relative aspect-[2/1] bg-violet-500/10">
                  {post.imageUrl ? (
                    <img src={getImageSrc(post.imageUrl)} alt="" loading="lazy" className="h-full w-full object-cover" />
                  ) : (
                    <BookOpen size={42} aria-hidden="true" className="absolute inset-0 m-auto text-violet-500" />
                  )}
                  {post.categoryId && (
                    <span className="absolute left-4 top-4 max-w-[calc(100%-2rem)] truncate rounded-full border border-violet-300 bg-violet-100 px-3 py-1 text-sm font-semibold text-violet-900">
                      {post.categoryId.name}
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col gap-3 p-5">
                  <h2 className="break-words text-xl font-bold leading-snug">{post.title}</h2>
                  {post.excerpt && <p className="line-clamp-3 break-words text-sm leading-relaxed">{post.excerpt}</p>}
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-2">
                    <div className="min-w-0 space-y-1 text-sm">
                      {post.authorName && <p className="flex items-center gap-2 font-semibold"><UserRound size={15} className="shrink-0" aria-hidden="true" /><span className="break-all">{post.authorName}</span></p>}
                      {post.createdAt && (
                        <time className="flex items-center gap-2" dateTime={post.createdAt.toISOString()}>
                          <CalendarDays size={15} aria-hidden="true" /> {dateFormat.format(post.createdAt)}
                        </time>
                      )}
                    </div>
                    {post.slug && (
                      <Link className="inline-flex items-center gap-1 text-sm font-bold text-violet-700" href={"/blog/" + encodeURIComponent(post.slug)} aria-label={"Read more: " + post.title}>
                        Read More <ArrowRight size={16} aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {!loadFailed && pages > 1 && (
          <nav aria-label="Blog pagination" className="flex flex-wrap justify-center gap-2">
            {page > 1 && <Link href={blogUrl(categoryId, page - 1)} className={pill + " " + inactivePill} aria-label="Previous page"><ArrowLeft size={16} aria-hidden="true" /></Link>}
            {pageNumbers.map((number) => (
              <Link key={number} href={blogUrl(categoryId, number)} aria-current={number === page ? "page" : undefined} className={pill + " " + (number === page ? activePill : inactivePill)}>
                {number}
              </Link>
            ))}
            {page < pages && <Link href={blogUrl(categoryId, page + 1)} className={pill + " " + inactivePill} aria-label="Next page"><ArrowRight size={16} aria-hidden="true" /></Link>}
          </nav>
        )}
      </section>
    </main>
  );
}
