import Link from "next/link";
import { connectDB } from "@/lib/db";
import { Course } from "@/models/Course";
import { Testimonial } from "@/models/Testimonial";
import { getImageSrc } from "@/lib/image-url";
import type { Metadata } from "next";
import { createMetadata } from "@/lib/seo";

export const metadata: Metadata = createMetadata({
  title: "Learn Practical Skills Online",
  description: "Explore expert-led courses, learn at your own pace and earn certificates with LearnHub.",
  path: "/",
});
export const dynamic = "force-dynamic";
export default async function Home() {
 let courses:any[]=[]; let reviews:any[]=[];
 try { await connectDB(); courses=await Course.find({published:true}).sort({createdAt:-1}).limit(3).lean(); reviews=await Testimonial.find({active:true}).limit(3).lean(); } catch {}
 return <main><section style={{background:"linear-gradient(115deg,#14213d,#3157d5)",color:"white",padding:"90px 0"}}><div className="container"><p style={{color:"#cbd8ff",fontWeight:700}}>YOUR LEARNING JOURNEY STARTS HERE</p><h1 style={{fontSize:"clamp(38px,6vw,64px)",maxWidth:760,lineHeight:1.08,margin:"15px 0"}}>Learn Today, <span style={{color:"#9fc3ff"}}>Lead Tomorrow.</span></h1><p style={{fontSize:18,maxWidth:620,lineHeight:1.7,color:"#e0e8ff"}}>Build practical skills with expert-led courses, learn at your own pace and earn certificates.</p><div style={{display:"flex",gap:12,marginTop:28}}><Link className="btn" href="/courses">Explore Courses</Link><Link className="btn secondary" href="/register">Join for Free</Link></div></div></section><section className="container" style={{padding:"65px 0"}}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}><div><p style={{color:"#3157d5",fontWeight:700}}>POPULAR LEARNING</p><h2 style={{fontSize:34,margin:"5px 0 25px"}}>Explore our courses</h2></div><Link href="/courses">View all →</Link></div><div className="grid grid-cols-1 md:grid-cols-3 gap-5">{courses.map((c:any)=><article className="card" key={String(c._id)}><img src={c.imageUrl} alt={c.title} style={{width:"100%",height:170,objectFit:"cover",borderRadius:10}}/><h3 style={{fontSize:20,fontWeight:800}}>{c.title}</h3><p style={{color:"#667085",lineHeight:1.6}}>{c.description.slice(0,110)}...</p><b>₹{c.discountedPrice}</b><div style={{marginTop:15}}><Link className="btn" href={`/courses/${c.slug}`}>View course</Link></div></article>)}{courses.length===0&&<p className="card">Courses will appear here once the admin publishes them.</p>}</div></section><section style={{background:"#eef2ff",padding:"55px 0"}}><div className="container"><h2 style={{fontSize:32}}>What our learners say</h2><div className="grid grid-cols-1 md:grid-cols-3 gap-5" style={{marginTop:24}}>{reviews.map((r:any)=><div className="card" key={String(r._id)}>{r.imageUrl&&<img src={getImageSrc(r.imageUrl)} alt={r.name} style={{width:56,height:56,objectFit:"cover",borderRadius:"50%"}}/>}<p>“{r.message}”</p><b>{r.name}</b><p style={{color:"#667085",margin:0}}>{r.role}</p></div>)}{reviews.length===0&&<p>Student testimonials coming soon.</p>}</div></div></section></main>;
}
