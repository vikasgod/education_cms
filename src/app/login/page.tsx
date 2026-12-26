"use client";

import { requestApi } from "@/lib/api-client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const { response: r, data: d } = await requestApi<{ error?: string; role?: string }>("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (!r.ok) {
      setError(d.error || "Login failed");
      return;
    }
    router.push(d.role === "admin" ? "/admin" : "/dashboard");
    router.refresh();
  }

  return (
    <main className="container" style={{ padding: "65px 0" }}>
      <form className="card" style={{ maxWidth: 440, margin: "auto" }} onSubmit={submit}>
        <h1 style={{ fontSize: 32 }}>Welcome back</h1>
        <label>Email<input type="email" value={email} onChange={e => setEmail(e.target.value)} required /></label>
        <label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} required /></label>
        {error && <p style={{ color: "crimson" }}>{error}</p>}
        <button className="btn" style={{ width: "100%" }}>Login</button>
        <p>New student? <Link href="/register" style={{ color: "#3157d5" }}>Create account</Link></p>
      </form>
    </main>
  );
}
