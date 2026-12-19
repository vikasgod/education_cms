import type { Metadata } from "next";
import { createMetadata } from "@/lib/seo";

export const metadata: Metadata = createMetadata({
  title: "Contact LearnHub",
  description: "Contact LearnHub for questions about courses, learning plans and certificates.",
  path: "/contact",
});

export default function Contact(){return <main className="container" style={{padding:"70px 0"}}><h1 style={{fontSize:42}}>Contact Us</h1><p>Have a question about a course? Send us a message.</p><form className="card" style={{maxWidth:600}} action="mailto:hello@example.com" method="post" encType="text/plain"><label>Name<input name="name" required/></label><label>Email<input name="email" type="email" required/></label><label>Message<textarea name="message" rows={5} required/></label><button className="btn">Send message</button></form><p style={{color:"#667085"}}>Replace hello@example.com with your support email before launch.</p></main>}