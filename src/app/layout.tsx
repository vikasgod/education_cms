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
 return <html lang="en"><body><SiteChrome role={role} name={session?.name}>{children}</SiteChrome></body></html>;
}
