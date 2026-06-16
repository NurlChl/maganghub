import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Company from "@/models/Company";
import User from "@/models/User";
import { rbacGuard } from "@/lib/rbac";

export async function GET(request: Request) {
  try {
    const guard = rbacGuard(request, ["Super Admin"]);
    if (!guard.authorized) {
      return guard.response;
    }

    await dbConnect();

    // Register User model for populating email
    const _dummyUser = User;

    // Fetch all companies
    const companies = await Company.find({ isDeleted: false })
      .populate({
        path: "userId",
        select: "email role createdAt",
      })
      .sort({ createdAt: -1 });

    return NextResponse.json({
      success: true,
      data: companies,
    });
  } catch (error: any) {
    console.error("Admin companies GET error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}
