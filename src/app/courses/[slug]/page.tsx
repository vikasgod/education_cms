import {notFound} from "next/navigation"; import {connectDB} from "@/lib/db"; import {Course} from "@/models/Course"; import {getSession} from "@/lib/auth"; import Link from "next/link"; import AddToCartButton from "@/components/AddToCartButton"; import CheckoutButton from "@/components/CheckoutButton";
import type { Metadata } from "next";
import { createMetadata } from "@/lib/seo";

export const dynamic="force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  await connectDB();
  const course: any = await Course.findOne({ slug, published: true })
    .select("title description imageUrl")
    .lean();

  if (!course) {
    return createMetadata({
      title: "Course Not Found",
      description: "The requested LearnHub course could not be found.",
      path: `/courses/${slug}`,
      noIndex: true,
    });
  }

  return createMetadata({
    title: course.title,
    description: String(course.description || "").slice(0, 160),
    path: `/courses/${slug}`,
    image: course.imageUrl,
  });
}
export default async function CourseDetails({params}:{params:Promise<{slug:string}>}){const {slug}=await params;await connectDB();const c:any=await Course.findOne({slug,published:true}).lean();if(!c)notFound();const session=await getSession();return <main className="container" style={{padding:"60px 0"}}><div className="grid grid-cols-1 md:grid-cols-2 gap-10"><div><img src={c.imageUrl} alt={c.title} style={{width:"100%",borderRadius:18}}/></div><div><p style={{color:"#3157d5",fontWeight:700}}>ONLINE COURSE</p><h1 style={{fontSize:40,lineHeight:1.15}}>{c.title}</h1><p style={{lineHeight:1.8,color:"#667085"}}>{c.description}</p><p><s style={{color:"#98a2b3"}}>₹{c.actualPrice}</s> <b style={{fontSize:28}}>₹{c.discountedPrice}</b></p><div style={{display:"flex",gap:10,flexWrap:"wrap"}}>{session?<CheckoutButton courseIds={[String(c._id)]}/>:<Link className="btn" href="/login">Login to purchase</Link>}<AddToCartButton course={{id:String(c._id),title:c.title,slug:c.slug,imageUrl:c.imageUrl,price:c.discountedPrice}}/></div></div></div></main>}
