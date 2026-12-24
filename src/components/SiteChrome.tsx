"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import Header from "@/components/Header";
import { CartProvider } from "@/components/CartContext";

type SiteChromeProps = {
  children: ReactNode;
  role?: "student" | "admin";
  name?: string;
  email?: string;
};

export default function SiteChrome({ children, role, name, email }: SiteChromeProps) {
  const pathname = usePathname();

  if (pathname.startsWith("/admin")) return children;

  return (
    <CartProvider>
      <Header role={role} name={name} email={email} />
      {children}
      <footer style={{ marginTop: 70, padding: "35px 0", background: "#14213d", color: "white" }}>
        <div className="container" style={{ display: "flex", justifyContent: "space-between", gap: 20, flexWrap: "wrap" }}>
          <b>LearnHub</b>
          <span>Learn today. Lead tomorrow.</span>
          <span>© {new Date().getFullYear()} LearnHub</span>
        </div>
      </footer>
    </CartProvider>
  );
}
