import Link from "next/link"; import {connectDB} from "@/lib/db"; import {Course} from "@/models/Course"; import {CourseCategory} from "@/models/CourseCategory"; import AddToCartButton from "@/components/AddToCartButton";
import type { Metadata } from "next";
import { createMetadata } from "@/lib/seo";

export const metadata: Metadata = createMetadata({
  title: "Online Courses",
  description: "Browse published LearnHub online courses and find practical training for your career.",
  path: "/courses",
});
export const dynamic="force-dynamic";
export default async function Courses({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const params = await searchParams;
  const selectedCategory = typeof params.category === "string" ? params.category.trim() : "";
  let data:any[]=[];
  let categories:any[]=[];
  try {
    await connectDB();
    [data, categories] = await Promise.all([
      Course.find({ published:true, ...(selectedCategory ? { category: selectedCategory } : {}) }).sort({createdAt:-1}).lean(),
      CourseCategory.find().sort({name:1}).select("name").lean(),
    ]);
  } catch {}
  return (
    <main className="container" style={{padding:"60px 20px"}}>
      <h1 style={{fontSize:42}}>{selectedCategory ? `${selectedCategory} courses` : "All Courses"}</h1>
      {categories.length > 0 && (
        <div style={{display:"flex",gap:8,flexWrap:"wrap",margin:"18px 0 24px"}}>
          <Link href="/courses" className="btn secondary" style={{padding:"8px 13px"}}>All</Link>
          {categories.map((category:any)=><Link key={String(category._id)} href={`/courses?category=${encodeURIComponent(category.name)}`} className={selectedCategory===category.name?"btn":"btn secondary"} style={{padding:"8px 13px"}}>{category.name}</Link>)}
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {data.map((c:any)=>{
          const discount = c.actualPrice > c.discountedPrice
            ? Math.round(((c.actualPrice - c.discountedPrice) / c.actualPrice) * 100)
            : 0;
          return (
            <article className="card" key={String(c._id)}>
              <img src={c.imageUrl} alt={c.title} style={{width:"100%",height:170,objectFit:"cover",borderRadius:10}}/>
              <h2 style={{fontSize:22,fontWeight:800}}>{c.title}</h2>
              <p>{c.description.slice(0,130)}...</p>
              <div style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap"}}>
                <b style={{fontSize:20}}>₹{c.discountedPrice}</b>
                {c.actualPrice > c.discountedPrice && (
                  <>
                    <span style={{color:"#667085",textDecoration:"line-through",fontSize:14}}>₹{c.actualPrice}</span>
                    <span style={{borderRadius:99,background:"#ecfdf3",color:"#067647",padding:"4px 8px",fontSize:12,fontWeight:800}}>{discount}% OFF</span>
                  </>
                )}
              </div>
              <div style={{display:"flex",gap:8,flexWrap:"wrap",marginTop:14}}>
                <Link className="btn" href={`/courses/${c.slug}`}>Course details</Link>
                <AddToCartButton course={{id:String(c._id),title:c.title,slug:c.slug,imageUrl:c.imageUrl,price:c.discountedPrice}}/>
              </div>
            </article>
          );
        })}
      </div>
      {!data.length&&<p className="card">No published courses found{selectedCategory ? ` in ${selectedCategory}` : " yet"}.</p>}
    </main>
  );
}
