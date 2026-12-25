import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { User } from "@/models/User";
import { connectDB } from "@/lib/db";
const secret = new TextEncoder().encode(process.env.JWT_SECRET || "development-only-change-this-secret-123456");
export async function createSession(user: { _id: unknown; name: string; email: string; role: string }) {
  const token = await new SignJWT({ name: user.name, email: user.email, role: user.role })
    .setProtectedHeader({ alg: "HS256" }).setSubject(String(user._id)).setIssuedAt()
    .setExpirationTime("7d").sign(secret);
  const jar = await cookies();
  jar.set("lms_session", token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 });
}
export async function getSession() {
  const jar = await cookies(); const token = jar.get("lms_session")?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret);
    await connectDB();
    const user = await User.findById(payload.sub).select("name email role active");
    if (!user || (String(user.role) === "student" && user.active === false)) return null;
    return { id: payload.sub!, email: String(user.email), name: String(user.name), role: String(user.role) };
  }
  catch { return null; }
}
export async function requireUser() {
  const session = await getSession(); if (!session) throw new Error("UNAUTHORIZED"); return session;
}
export async function requireAdmin() {
  const session = await requireUser(); if (session.role !== "admin") throw new Error("FORBIDDEN"); return session;
}
export async function ensureAdminSeed() {
  await connectDB();
  const configuredEmail = process.env.ADMIN_EMAIL; const password = process.env.ADMIN_PASSWORD;
  if (!configuredEmail || !password) return;
  const email = configuredEmail.trim().toLowerCase();
  const existing = await User.findOne({ email });
  if (!existing) {
    const bcrypt = await import("bcryptjs");
    try {
      await User.create({ name: "Administrator", email, passwordHash: await bcrypt.hash(password, 12), role: "admin" });
    } catch (error) {
      if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) return;
      throw error;
    }
  }
}
