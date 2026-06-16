import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import RefreshToken from "@/models/RefreshToken";

export async function POST() {
  try {
    await dbConnect();

    // Read cookie
    const { cookies } = await import("next/headers");
    const cookieStore = await cookies();
    const refreshToken = cookieStore.get("refreshToken")?.value;

    if (refreshToken) {
      // Delete from DB
      await RefreshToken.deleteOne({ token: refreshToken });
    }

    // Create response
    const response = NextResponse.json({
      success: true,
      message: "Berhasil logout",
    });

    // Clear Cookie
    response.cookies.delete("refreshToken");

    return response;
  } catch (error: any) {
    console.error("Logout error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}
