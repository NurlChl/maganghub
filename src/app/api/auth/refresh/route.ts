import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import RefreshToken from "@/models/RefreshToken";
import { verifyRefreshToken, signAccessToken, signRefreshToken } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    await dbConnect();
    
    // Read cookie
    // Next.js App Router exposes cookies on request.headers or we can use cookies() helper.
    // However, Request object cookies can be parsed from the Cookie header, or we can use cookies() helper from next/headers.
    // The next/headers cookies() helper is read-only in middleware, but fully readable and writeable in API routes.
    // Let's import cookies from next/headers.
    const { cookies } = await import("next/headers");
    const cookieStore = await cookies();
    const oldRefreshToken = cookieStore.get("refreshToken")?.value;

    if (!oldRefreshToken) {
      return NextResponse.json(
        { success: false, message: "Token tidak ditemukan" },
        { status: 401 }
      );
    }

    // Verify JWT
    const payload = verifyRefreshToken(oldRefreshToken);
    if (!payload) {
      // Invalidate cookie if signature is invalid
      const response = NextResponse.json(
        { success: false, message: "Token tidak valid atau kedaluwarsa" },
        { status: 401 }
      );
      response.cookies.delete("refreshToken");
      return response;
    }

    // Check DB for this Refresh Token
    const dbToken = await RefreshToken.findOne({ token: oldRefreshToken });

    if (!dbToken) {
      // SECURITY WARNING: Replay attack detected!
      // This token was either already rotated (used) or is malicious.
      // Revoke all tokens for this user!
      await RefreshToken.deleteMany({ userId: payload.userId });

      const response = NextResponse.json(
        { success: false, message: "Terdeteksi percobaan akses ganda. Sesi Anda telah dinonaktifkan." },
        { status: 401 }
      );
      response.cookies.delete("refreshToken");
      return response;
    }

    // Token is valid and exists. Let's rotate it!
    const tokenPayload = {
      userId: payload.userId,
      email: payload.email,
      role: payload.role,
    };

    const newAccessToken = signAccessToken(tokenPayload);
    const newRefreshToken = signRefreshToken(tokenPayload);

    // Delete the used old refresh token
    await RefreshToken.deleteOne({ _id: dbToken._id });

    // Save the new refresh token in DB
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days expiration

    await RefreshToken.create({
      userId: payload.userId,
      token: newRefreshToken,
      expiresAt,
    });

    // Create response
    const response = NextResponse.json({
      success: true,
      data: {
        accessToken: newAccessToken,
        user: {
          id: payload.userId,
          email: payload.email,
          role: payload.role,
        },
      },
    });

    // Set updated cookie
    response.cookies.set({
      name: "refreshToken",
      value: newRefreshToken,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });

    return response;
  } catch (error: any) {
    console.error("Token refresh error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}
