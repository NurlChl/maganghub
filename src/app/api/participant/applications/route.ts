import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import ParticipantProfile from "@/models/ParticipantProfile";
import Application from "@/models/Application";
// Import related models to register them in Mongoose before populating
import Internship from "@/models/Internship";
import Company from "@/models/Company";
import { rbacGuard } from "@/lib/rbac";

export async function GET(request: Request) {
  try {
    const guard = rbacGuard(request, ["Participant"]);
    if (!guard.authorized) {
      return guard.response;
    }

    await dbConnect();

    // 1. Get Participant Profile ID
    const profile = await ParticipantProfile.findOne({
      userId: guard.user.userId,
      isDeleted: false,
    });

    if (!profile) {
      return NextResponse.json(
        { success: false, message: "Profil tidak ditemukan" },
        { status: 404 }
      );
    }

    // 2. Fetch all applications and populate details
    const applications = await Application.find({
      participantId: profile._id,
      isDeleted: false,
    })
      .populate({
        path: "internshipId",
        select: "title slug location duration workType deadline status",
      })
      .populate({
        path: "companyId",
        select: "companyName logo website slug",
      })
      .sort({ createdAt: -1 });

    return NextResponse.json({
      success: true,
      data: applications,
    });
  } catch (error: any) {
    console.error("Participant applications fetch error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}
