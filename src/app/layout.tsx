import "./globals.css";
import SiteChrome from "@/components/SiteChrome";
import { getSession } from "@/lib/auth";
export const metadata = { title: "LearnHub | Online Learning", description: "Learn skills and earn certificates" };
export const dynamic = "force-dynamic";
export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
 const session = await getSession();
 const role = session?.role === "admin" ? "admin" : session?.role === "student" ? "student" : undefined;
 return <html lang="en"><body><SiteChrome role={role} name={session?.name}>{children}</SiteChrome></body></html>;
}
