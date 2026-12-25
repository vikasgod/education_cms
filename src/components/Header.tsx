"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookOpen, ChevronDown, LogOut, Menu, ReceiptText, UserRound, X } from "lucide-react";
import { useCart } from "@/components/CartContext";
import ThemeToggle from "@/components/ThemeToggle";

type HeaderProps = {
  role?: "student" | "admin";
  name?: string;
  email?: string;
};

export default function Header({ role, name, email }: HeaderProps) {
  const router = useRouter();
  const { items } = useCart();
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const accountTriggerRef = useRef<HTMLButtonElement>(null);
  const mobileNavRef = useRef<HTMLElement>(null);
  const mobileMenuTriggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!accountMenuOpen) return;

    function closeOnOutsideClick(event: PointerEvent) {
      if (mobileMenuOpen && event.target instanceof Node && mobileNavRef.current?.contains(event.target)) return;
      if (event.target instanceof Node && !accountMenuRef.current?.contains(event.target)) {
        setAccountMenuOpen(false);
      }
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setAccountMenuOpen(false);
        if (!mobileMenuOpen) accountTriggerRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [accountMenuOpen, mobileMenuOpen]);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    function closeOnOutsideClick(event: PointerEvent) {
      if (event.target instanceof Node && !mobileNavRef.current?.contains(event.target)) {
        setMobileMenuOpen(false);
        setAccountMenuOpen(false);
      }
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
        setAccountMenuOpen(false);
        mobileMenuTriggerRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [mobileMenuOpen]);

  async function logout() {
    setLoggingOut(true);
    setLogoutError("");
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) throw new Error("Could not log out. Please try again.");
      setAccountMenuOpen(false);
      setMobileMenuOpen(false);
      router.push("/login");
      router.refresh();
    } catch (error) {
      setLogoutError(error instanceof Error ? error.message : "Could not log out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  }

  function toggleMobileMenu() {
    const nextOpen = !mobileMenuOpen;
    setMobileMenuOpen(nextOpen);
    setAccountMenuOpen(nextOpen && role === "student");
  }

  function closeMobileMenu() {
    setMobileMenuOpen(false);
    setAccountMenuOpen(false);
  }

  const avatarText = name?.trim().charAt(0).toUpperCase() || "U";

  return (
    <header className="site-header">
      <nav
        ref={mobileNavRef}
        className="container site-header-nav"
      >
        <Link href="/" className="site-logo" onClick={closeMobileMenu}>LearnHub</Link>
        <button
          ref={mobileMenuTriggerRef}
          type="button"
          className="mobile-nav-toggle"
          aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileMenuOpen}
          aria-controls="primary-navigation"
          onClick={toggleMobileMenu}
        >
          {mobileMenuOpen ? <X size={23} /> : <Menu size={23} />}
        </button>
        <div id="primary-navigation" className={`site-nav-links${mobileMenuOpen ? " is-open" : ""}`}>
          <Link href="/" onClick={closeMobileMenu}>Home</Link>
          <Link href="/courses" onClick={closeMobileMenu}>Courses</Link>
          <Link href="/about" onClick={closeMobileMenu}>About</Link>
          <Link href="/blog" onClick={closeMobileMenu}>Blog</Link>
          <Link href="/contact" onClick={closeMobileMenu}>Contact</Link>
          <Link href="/cart" className="site-nav-primary" onClick={closeMobileMenu}>Cart ({items.length})</Link>
          {role === "admin" ? (
            <>
              <Link href="/admin" className="site-nav-primary" onClick={closeMobileMenu}>Admin Dashboard</Link>
              {logoutError && <span role="alert" className="account-menu-error">{logoutError}</span>}
              <button type="button" className="site-nav-action" onClick={logout} disabled={loggingOut}>
                {loggingOut ? "Logging out..." : "Logout"}
              </button>
            </>
          ) : role === "student" ? (
            <div className="account-menu" ref={accountMenuRef}>
              <button
                ref={accountTriggerRef}
                type="button"
                className="account-menu-trigger"
                aria-label={`Open ${name || "student"} account menu`}
                aria-haspopup="menu"
                aria-expanded={accountMenuOpen}
                aria-controls="student-account-menu"
                onClick={() => {
                  setLogoutError("");
                  setAccountMenuOpen((open) => !open);
                }}
              >
                <span className="account-avatar" aria-hidden="true">{avatarText}</span>
                <ChevronDown className="account-menu-chevron" size={16} aria-hidden="true" />
              </button>
              {accountMenuOpen && (
                <div className="account-menu-panel" id="student-account-menu">
                  <div className="account-menu-user">
                    <span className="account-avatar account-avatar--large" aria-hidden="true">{avatarText}</span>
                    <div className="account-menu-user-details">
                      <strong>{name || "Student"}</strong>
                      {email && <span>{email}</span>}
                    </div>
                  </div>
                  <Link href="/dashboard#profile-details" className="account-menu-item" onClick={closeMobileMenu}>
                    <UserRound size={17} /> My profile details
                  </Link>
                  <Link href="/dashboard#my-courses" className="account-menu-item" onClick={closeMobileMenu}>
                    <BookOpen size={17} /> My courses
                  </Link>
                  <Link href="/dashboard#my-orders" className="account-menu-item" onClick={closeMobileMenu}>
                    <ReceiptText size={17} /> My orders
                  </Link>
                  {logoutError && <p className="account-menu-error" role="alert">{logoutError}</p>}
                  <button type="button" className="account-menu-item account-menu-logout" onClick={() => void logout()} disabled={loggingOut}>
                    <LogOut size={17} /> {loggingOut ? "Logging out..." : "Logout"}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link href="/login" onClick={closeMobileMenu}>Login</Link>
              <Link href="/register" onClick={closeMobileMenu}>Register</Link>
            </>
          )}
          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
}
