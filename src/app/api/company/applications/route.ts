import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Company from "@/models/Company";
import Application from "@/models/Application";
import Internship from "@/models/Internship";
import ParticipantProfile from "@/models/ParticipantProfile";
import { rbacGuard } from "@/lib/rbac";

export async function GET(request: Request) {
  try {
    const guard = rbacGuard(request, ["Company"]);
    if (!guard.authorized) {
      return guard.response;
    }

    await dbConnect();

    // 1. Get Company profile
    const company = await Company.findOne({
      userId: guard.user.userId,
      isDeleted: false,
    });

    if (!company) {
      return NextResponse.json(
        { success: false, message: "Profil perusahaan tidak ditemukan" },
        { status: 404 }
      );
    }

    // Explicitly import models to register them on Mongoose stack
    // (Crucial to avoid "Schema not registered" error on populate)
    const _dummyIntern = Internship;
    const _dummyPart = ParticipantProfile;

    // 2. Fetch all applications belonging to this company's postings
    const applications = await Application.find({
      companyId: company._id,
      isDeleted: false,
    })
      .populate({
        path: "internshipId",
        select: "title slug location duration workType",
      })
      .populate({
        path: "participantId",
        select: "fullName phone university major semester gpa skills experiences cvUrl ktpUrl completionPercentage",
      })
      .sort({ createdAt: -1 });

    return NextResponse.json({
      success: true,
      data: applications,
    });
  } catch (error: any) {
    console.error("Company applications GET error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}
