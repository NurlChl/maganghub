import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import User from "@/models/User";
import { rbacGuard } from "@/lib/rbac";
import bcrypt from "bcryptjs";
import { logActivity } from "@/lib/logger";

export async function GET(request: Request) {
  try {
    const guard = rbacGuard(request, ["Super Admin"]);
    if (!guard.authorized) {
      return guard.response;
    }

    await dbConnect();
    const admins = await User.find({ role: "Super Admin", isDeleted: false }, "-passwordHash");
    return NextResponse.json({
      success: true,
      data: admins,
    });
  } catch (error: any) {
    console.error("GET admin users error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const guard = rbacGuard(request, ["Super Admin"]);
    if (!guard.authorized) {
      return guard.response;
    }

    await dbConnect();
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { success: false, message: "Email dan password wajib diisi" },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, message: "Format email tidak valid" },
        { status: 400 }
      );
    }

    const existingUser = await User.findOne({ email, isDeleted: false });
    if (existingUser) {
      return NextResponse.json(
        { success: false, message: "User dengan email ini sudah terdaftar" },
        { status: 400 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const newAdmin = await User.create({
      email,
      passwordHash,
      role: "Super Admin",
      status: "Active",
      emailVerified: true,
    });

    // Audit log
    try {
      const ip = request.headers.get("x-forwarded-for") || "";
      await logActivity({
        actorId: guard.user.userId,
        action: `Create Admin User: ${email}`,
        module: "User Management",
        payload: { adminId: newAdmin._id, email },
        ipAddress: ip,
      });
    } catch (err) {
      console.error("Failed to write audit log:", err);
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          id: newAdmin._id,
          email: newAdmin.email,
          role: newAdmin.role,
        },
        message: "Akun Super Admin baru berhasil dibuat",
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("POST admin user creation error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
