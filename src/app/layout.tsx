import "./globals.css";
import SiteChrome from "@/components/SiteChrome";
import { getSession } from "@/lib/auth";
import type { Metadata } from "next";
import { metadataBase } from "@/lib/seo";

export const metadata: Metadata = {
  metadataBase,
  title: { default: "LearnHub | Online Learning", template: "%s | LearnHub" },
  description: "Build practical skills with expert-led online courses and earn certificates.",
  applicationName: "LearnHub",
  authors: [{ name: "LearnHub" }],
  keywords: ["online courses", "LearnHub", "skill development", "online learning", "certificates"],
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "LearnHub",
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};
export const dynamic = "force-dynamic";
export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
 const session = await getSession();
 const role = session?.role === "admin" ? "admin" : session?.role === "student" ? "student" : undefined;
 return (
  <html lang="en" suppressHydrationWarning>
   <head>
    <script
     dangerouslySetInnerHTML={{
      __html: `try{var t=localStorage.getItem("learnhub-theme");if(t!=="dark"&&t!=="light")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t}catch(e){console.warn("Could not initialize the theme preference",e);document.documentElement.dataset.theme="light"}`,
     }}
    />
   </head>
   <body><SiteChrome role={role} name={session?.name} email={session?.email}>{children}</SiteChrome></body>
  </html>
 );
}
