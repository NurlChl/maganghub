import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import User from "@/models/User";
import ParticipantProfile from "@/models/ParticipantProfile";
import Company from "@/models/Company";
import { verifyAccessToken } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const authHeader = request.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json(
        { success: false, message: "Token tidak disediakan atau tidak valid" },
        { status: 401 }
      );
    }

    const token = authHeader.split(" ")[1];
    const payload = verifyAccessToken(token);

    if (!payload) {
      return NextResponse.json(
        { success: false, message: "Token kedaluwarsa atau tidak valid" },
        { status: 401 }
      );
    }

    await dbConnect();

    // Query user details
    const user = await User.findById(payload.userId).select("-passwordHash");
    if (!user || user.isDeleted) {
      return NextResponse.json(
        { success: false, message: "Pengguna tidak ditemukan" },
        { status: 404 }
      );
    }

    if (user.status !== "Active") {
      return NextResponse.json(
        { success: false, message: "Akun Anda tidak aktif" },
        { status: 403 }
      );
    }

    let profile = null;

    // Fetch related profile or company details
    if (user.role === "Participant") {
      profile = await ParticipantProfile.findOne({ userId: user._id, isDeleted: false });
    } else if (user.role === "Company") {
      profile = await Company.findOne({ userId: user._id, isDeleted: false });
    }

    return NextResponse.json({
      success: true,
      data: {
        user,
        profile,
      },
    });
  } catch (error: any) {
    console.error("Current user fetch error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}
