import Link from "next/link"; import {connectDB} from "@/lib/db"; import {Course} from "@/models/Course"; import AddToCartButton from "@/components/AddToCartButton";
import type { Metadata } from "next";
import { createMetadata } from "@/lib/seo";

export const metadata: Metadata = createMetadata({
  title: "Online Courses",
  description: "Browse published LearnHub online courses and find practical training for your career.",
  path: "/courses",
});
export const dynamic="force-dynamic";
export default async function Courses(){let data:any[]=[];try{await connectDB();data=await Course.find({published:true}).sort({createdAt:-1}).lean()}catch{}return <main className="container" style={{padding:"60px 0"}}><h1 style={{fontSize:42}}>All Courses</h1><div className="grid grid-cols-1 md:grid-cols-3 gap-5" style={{marginTop:25}}>{data.map((c:any)=><article className="card" key={String(c._id)}><img src={c.imageUrl} alt={c.title} style={{width:"100%",height:170,objectFit:"cover",borderRadius:10}}/><h2 style={{fontSize:22,fontWeight:800}}>{c.title}</h2><p>{c.description.slice(0,130)}...</p><b>₹{c.discountedPrice}</b><div style={{display:"flex",gap:8,flexWrap:"wrap",marginTop:14}}><Link className="btn" href={`/courses/${c.slug}`}>Course details</Link><AddToCartButton course={{id:String(c._id),title:c.title,slug:c.slug,imageUrl:c.imageUrl,price:c.discountedPrice}}/></div></article>)}</div>{!data.length&&<p>No published courses yet.</p>}</main>}
