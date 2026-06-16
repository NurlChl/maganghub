import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import User from "@/models/User";
import RefreshToken from "@/models/RefreshToken";
import { verifyPassword, signAccessToken, signRefreshToken, hashPassword } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    await dbConnect();

    // Ensure Super Admin exists
    const adminExists = await User.findOne({ email: "admin@maganghub.go.id" });
    if (!adminExists) {
      const adminPasswordHash = await hashPassword("AdminPassword123!");
      await User.create({
        email: "admin@maganghub.go.id",
        passwordHash: adminPasswordHash,
        role: "Super Admin",
        status: "Active",
        emailVerified: true,
      });
      console.log("Super Admin auto-seeded on login demand.");
    }

    const body = await request.json();
    const { email, password } = body;

    // Validate inputs
    if (!email || !password) {
      return NextResponse.json(
        { success: false, message: "Email dan password wajib diisi" },
        { status: 400 }
      );
    }

    // Find User
    const user = await User.findOne({ email, isDeleted: false });
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Email atau password salah" },
        { status: 401 }
      );
    }

    // Verify Password
    const isPasswordValid = await verifyPassword(password, user.passwordHash);
    if (!isPasswordValid) {
      return NextResponse.json(
        { success: false, message: "Email atau password salah" },
        { status: 401 }
      );
    }

    // Check account status
    if (user.status !== "Active") {
      return NextResponse.json(
        { success: false, message: "Akun Anda dinonaktifkan atau ditangguhkan" },
        { status: 403 }
      );
    }

    // Create Tokens payload
    const tokenPayload = {
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    };

    const accessToken = signAccessToken(tokenPayload);
    const refreshToken = signRefreshToken(tokenPayload);

    // Save Refresh Token in DB
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days expiration

    await RefreshToken.create({
      userId: user._id,
      token: refreshToken,
      expiresAt,
    });

    // Create response
    const response = NextResponse.json({
      success: true,
      data: {
        accessToken,
        user: {
          id: user._id,
          email: user.email,
          role: user.role,
        },
      },
    });

    // Set HTTP-only Cookie for Refresh Token
    response.cookies.set({
      name: "refreshToken",
      value: refreshToken,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 7 * 24 * 60 * 60, // 7 days in seconds
    });

    return response;
  } catch (error: any) {
    console.error("Login error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}
