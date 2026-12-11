import { NextResponse } from "next/server";
import { db } from "@/prisma/db";
import { hashPassword, setSessionCookie } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = String(body.name ?? "").trim();
    const email = String(body.email ?? "")
      .trim()
      .toLowerCase();
    const phone = String(body.phone ?? "").trim();
    const password = String(body.password ?? "");
    const description = body.description
      ? String(body.description).trim()
      : null;
    const logoUrl = body.logoUrl ? String(body.logoUrl).trim() : null;

    if (!name || !email || !phone || password.length < 6) {
      return NextResponse.json(
        {
          error:
            "Name, email, phone, and a password (at least 6 characters) are required.",
        },
        { status: 400 },
      );
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const existing = await (db as any).orm.Organization.where({
      email,
    }).first();
    if (existing) {
      return NextResponse.json(
        { error: "An organization with this email already exists." },
        { status: 409 },
      );
    }

    const passwordHash = await hashPassword(password);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const org = await db.orm.Organization.create({
      id: crypto.randomUUID(),
      name,
      email,
      phone,
      passwordHash,
      description: description || null,
    });

    await setSessionCookie(org.id);

    return NextResponse.json(
      {
        organization: {
          id: org.id,
          name: org.name,
          email: org.email,
          phone: org.phone,
        },
      },
      { status: 201 },
    );
  } catch (err) {
    console.error("Signup error:", err);
    return NextResponse.json(
      { error: "Failed to register organization." },
      { status: 500 },
    );
  }
}
