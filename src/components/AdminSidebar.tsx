"use client";

import { apiRequest } from "@/lib/api-client";

import {
  BookOpen,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Mail,
  Newspaper,
  ShoppingCart,
  Tags,
  TicketPercent,
  Users,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";

const navigation = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Courses", href: "/admin/courses", icon: BookOpen },
  { label: "Course categories", href: "/admin/categories", icon: Tags },
  { label: "Course exams", href: "/admin/exams", icon: ClipboardList },
  { label: "Orders", href: "/admin/orders", icon: ShoppingCart },
  { label: "Pricing & Offers", href: "/admin/coupons", icon: TicketPercent },
  { label: "Our Teacher", href: "/admin/teacher", icon: Users },
  { label: "Students", href: "/admin/students", icon: Users },
  { label: "Blogs", href: "/admin/blogs", icon: Newspaper },
  { label: "Blog Categories", href: "/admin/blog-categories", icon: Tags },
  { label: "Contact messages", href: "/admin/contact", icon: Mail },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await apiRequest("/api/auth/logout", { method: "POST" }, "Unable to log out");
    router.push("/login");
    router.refresh();
  }

  return (
    <aside className="admin-sidebar">
      <Link href="/admin" className="admin-brand">
        Learn<span>-CRM</span>
      </Link>
      <p className="admin-nav-label">WORKSPACE</p>
      <nav className="admin-nav" aria-label="Admin navigation">
        {navigation.map(({ label, href, icon: Icon }) => {
          const active = pathname === href || (href !== "/admin" && pathname.startsWith(`${href}/`));
          return (
            <Link
              className={`admin-nav-link${active ? " active" : ""}`}
              href={href}
              key={href}
              aria-current={active ? "page" : undefined}
            >
              <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="admin-sidebar-bottom">
        <ThemeToggle />
        <Link href="/" className="admin-home-link">View public website</Link>
        <button type="button" className="admin-logout" onClick={logout}>
          <LogOut size={18} aria-hidden="true" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
