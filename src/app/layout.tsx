import "./globals.css";
import Link from "next/link";
export const metadata = { title: "LearnHub | Online Learning", description: "Learn skills and earn certificates" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
 return <html lang="en"><body><header style={{background:"white",borderBottom:"1px solid #e7ebf2"}}><nav className="container" style={{height:72,display:"flex",alignItems:"center",justifyContent:"space-between",gap:20}}><Link href="/" style={{fontWeight:900,fontSize:22,color:"#3157d5"}}>LearnHub</Link><div style={{display:"flex",gap:20,flexWrap:"wrap",fontSize:14}}><Link href="/courses">Courses</Link><Link href="/about">About</Link><Link href="/blog">Blog</Link><Link href="/contact">Contact</Link><Link href="/login">Login</Link><Link href="/dashboard">My Account</Link></div></nav></header>{children}<footer style={{marginTop:70,padding:"35px 0",background:"#14213d",color:"white"}}><div className="container" style={{display:"flex",justifyContent:"space-between",gap:20,flexWrap:"wrap"}}><b>LearnHub</b><span>Learn today. Lead tomorrow.</span><span>© {new Date().getFullYear()} LearnHub</span></div></footer></body></html>;
}
