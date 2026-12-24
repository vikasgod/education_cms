"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/CartContext";
import ThemeToggle from "@/components/ThemeToggle";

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
    <header className="site-header">
      <nav
        className="container site-header-nav"
      >
        <Link href="/" className="site-logo">LearnHub</Link>
        <div className="site-nav-links">
          <Link href="/courses">Courses</Link>
          <Link href="/about">About</Link>
          <Link href="/blog">Blog</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/cart" className="site-nav-primary">Cart ({items.length})</Link>
          {role === "admin" ? (
            <>
              <Link href="/admin" className="site-nav-primary">Admin Dashboard</Link>
              <button type="button" className="site-nav-action" onClick={logout}>
                Logout
              </button>
            </>
          ) : role === "student" ? (
            <>
              <Link href="/dashboard" className="site-nav-primary">{name || "My Profile"}</Link>
              <button type="button" className="site-nav-action" onClick={logout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/login">Login</Link>
              <Link href="/register">Register</Link>
            </>
          )}
          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
}
