import type { Metadata } from "next";
import { createMetadata } from "@/lib/seo";

export const metadata: Metadata = createMetadata({
  title: "About LearnHub",
  description: "Learn about LearnHub's practical online courses, assessments and career-ready certificates.",
  path: "/about",
});

export default function About(){return <main className="container" style={{padding:"70px 0"}}><h1 style={{fontSize:42}}>About LearnHub</h1><p style={{maxWidth:720,lineHeight:1.8,color:"#667085"}}>We help learners build practical, career-ready skills through structured online courses, assessments and certificates.</p></main>}