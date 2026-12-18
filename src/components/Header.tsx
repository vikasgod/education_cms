"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/CartContext";

type HeaderProps = {
  role?: "student" | "admin";
  name?: string;
};

export default function Header({ role, name }: HeaderProps) {
  const router = useRouter();
  const { items } = useCart();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <header style={{ background: "white", borderBottom: "1px solid #e7ebf2" }}>
      <nav
        className="container"
        style={{ height: 72, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 20 }}
      >
        <Link href="/" style={{ fontWeight: 900, fontSize: 22, color: "#3157d5" }}>LearnHub</Link>
        <div style={{ display: "flex", alignItems: "center", gap: 20, flexWrap: "wrap", fontSize: 14 }}>
          <Link href="/courses">Courses</Link>
          <Link href="/about">About</Link>
          <Link href="/blog">Blog</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/cart" style={{ color: "#3157d5", fontWeight: 700 }}>Cart ({items.length})</Link>
          {role === "admin" ? (
            <>
              <Link href="/admin" style={{ color: "#3157d5", fontWeight: 700 }}>Admin Dashboard</Link>
              <button type="button" onClick={logout} style={{ border: 0, background: "none", cursor: "pointer", color: "#3157d5" }}>
                Logout
              </button>
            </>
          ) : role === "student" ? (
            <>
              <Link href="/dashboard" style={{ color: "#3157d5", fontWeight: 700 }}>{name || "My Profile"}</Link>
              <button type="button" onClick={logout} style={{ border: 0, background: "none", cursor: "pointer", color: "#3157d5" }}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/login">Login</Link>
              <Link href="/register">Register</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
