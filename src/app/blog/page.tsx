import {connectDB} from "@/lib/db";import {Blog} from "@/models/Blog";import Link from "next/link";import {getImageSrc} from "@/lib/image-url";
import type { Metadata } from "next";
import { createMetadata } from "@/lib/seo";

export const metadata: Metadata = createMetadata({
  title: "Learning Blog",
  description: "Read LearnHub articles and learning resources for career and skill development.",
  path: "/blog",
});
export const dynamic="force-dynamic";
export default async function BlogPage(){let posts:any[]=[];try{await connectDB();posts=await Blog.find({published:true}).sort({createdAt:-1}).lean()}catch{}return <main className="container" style={{padding:"55px 0"}}><h1 style={{fontSize:40}}>Latest Articles</h1><div className="grid grid-cols-1 md:grid-cols-3 gap-5" style={{marginTop:25}}>{posts.map(p=><article className="card" key={String(p._id)}>{p.imageUrl&&<img src={getImageSrc(p.imageUrl)} alt={p.title} style={{width:"100%",height:160,objectFit:"cover"}}/>}<h2>{p.title}</h2><p>{p.excerpt}</p></article>)}</div>{!posts.length&&<p>No articles published yet.</p>}</main>}
