import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Company from "@/models/Company";
import Application from "@/models/Application";
import ParticipantProfile from "@/models/ParticipantProfile";
import Internship from "@/models/Internship";
import Notification from "@/models/Notification";
import { rbacGuard } from "@/lib/rbac";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const guard = rbacGuard(request, ["Company"]);
    if (!guard.authorized) {
      return guard.response;
    }

    await dbConnect();
    const { id } = await params;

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

    // 2. Fetch specific application and verify it belongs to this company
    const application = await Application.findOne({
      _id: id,
      companyId: company._id,
      isDeleted: false,
    });

    if (!application) {
      return NextResponse.json(
        { success: false, message: "Lamaran tidak ditemukan atau Anda tidak berwenang mengelolanya" },
        { status: 404 }
      );
    }

    const body = await request.json();
    const { status, notes } = body;

    const allowedStatuses = ["Submitted", "Reviewed", "Shortlisted", "Interview", "Accepted", "Rejected"];
    if (status && !allowedStatuses.includes(status)) {
      return NextResponse.json(
        { success: false, message: "Status lamaran tidak valid" },
        { status: 400 }
      );
    }

    if (status) application.status = status;
    if (notes !== undefined) application.notes = notes;

    await application.save();

    // 3. Create Notification for the Participant
    try {
      const participant = await ParticipantProfile.findById(application.participantId);
      const internship = await Internship.findById(application.internshipId);
      if (participant && internship) {
        await Notification.create({
          userId: participant.userId,
          title: `Evaluasi Lamaran: ${status}`,
          content: `Lamaran Anda untuk posisi "${internship.title}" telah diperbarui menjadi "${status}". Catatan peninjau: ${notes || "-"}`,
        });
      }
    } catch (err) {
      console.error("Failed to create participant notification:", err);
    }

    return NextResponse.json({
      success: true,
      data: application,
      message: "Status lamaran berhasil diperbarui",
    });
  } catch (error: any) {
    console.error("Company application PUT status error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}
