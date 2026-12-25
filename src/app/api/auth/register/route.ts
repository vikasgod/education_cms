import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { createSession } from "@/lib/auth";
export async function POST(req: NextRequest) {
    try {
        const { name, email, password } = await req.json();
        if (!name || !email || !password || password.length < 8)
            return NextResponse.json(
                { error: "Name, email and password (8+ chars) are required" },
                { status: 400 });
        const normalizedEmail = String(email).trim().toLowerCase();
        await connectDB();
        const existingUser = await User.findOne({ email: normalizedEmail });
        if (existingUser && existingUser.role === "student" && existingUser.active === false)
            return NextResponse.json(
                { error: "This account is disconnected. Please contact the admin." },
                { status: 403 }
            );
        if (existingUser)
            return NextResponse.json(
                { error: "Email already registered" },
                { status: 409 }
            );
        const user = await User.create(
            {
                name, email: normalizedEmail,
                passwordHash: await bcrypt.hash(password, 12)
            }
        );
        await createSession(user);
        return NextResponse.json({ ok: true })
    } catch (error) {
        if (typeof error === "object" && error !== null && "code" in error && error.code === 11000)
            return NextResponse.json({ error: "Email already registered" }, { status: 409 });
        return NextResponse.json({ error: "Registration failed" }, { status: 500 });
    }
}
