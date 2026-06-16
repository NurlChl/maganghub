import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import ParticipantProfile from "@/models/ParticipantProfile";
import Internship from "@/models/Internship";
import Application from "@/models/Application";
import Company from "@/models/Company";
import Notification from "@/models/Notification";
import SystemSetting from "@/models/SystemSetting";
import { rbacGuard } from "@/lib/rbac";

export async function POST(request: Request) {
  try {
    const guard = rbacGuard(request, ["Participant"]);
    if (!guard.authorized) {
      return guard.response;
    }

    await dbConnect();
    
    // Check timeline settings
    const settings = await SystemSetting.findOne();
    if (settings) {
      const now = new Date();
      if (now < settings.applyStart || now > settings.applyEnd) {
        return NextResponse.json(
          {
            success: false,
            message: `Pendaftaran lowongan magang sedang ditutup. Periode pendaftaran: ${settings.applyStart.toLocaleDateString("id-ID")} s/d ${settings.applyEnd.toLocaleDateString("id-ID")}`,
          },
          { status: 400 }
        );
      }
    }

    const body = await request.json();
    const { internshipId } = body;

    if (!internshipId) {
      return NextResponse.json(
        { success: false, message: "ID lowongan wajib ditentukan" },
        { status: 400 }
      );
    }

    // 1. Get Participant Profile
    const profile = await ParticipantProfile.findOne({
      userId: guard.user.userId,
      isDeleted: false,
    });

    if (!profile) {
      return NextResponse.json(
        { success: false, message: "Profil Anda tidak ditemukan. Harap lengkapi registrasi." },
        { status: 404 }
      );
    }

    // 2. Validate Profile Completeness
    if (profile.completionPercentage < 100) {
      return NextResponse.json(
        {
          success: false,
          message: `Profil Anda baru ${profile.completionPercentage}% lengkap. Profil harus 100% lengkap sebelum dapat melamar. Silakan isi data diri, pendidikan, pengalaman, dan berkas di dashboard.`,
        },
        { status: 400 }
      );
    }

    // 3. Find the Internship Opportunity
    const internship = await Internship.findOne({ _id: internshipId, isDeleted: false });
    if (!internship) {
      return NextResponse.json(
        { success: false, message: "Lowongan magang tidak ditemukan atau sudah diarsipkan" },
        { status: 404 }
      );
    }

    if (internship.status !== "Active") {
      return NextResponse.json(
        { success: false, message: "Lowongan magang ini tidak menerima pendaftaran baru saat ini" },
        { status: 400 }
      );
    }

    // 4. Check if already applied (double application prevention)
    const alreadyApplied = await Application.findOne({
      internshipId,
      participantId: profile._id,
      isDeleted: false,
    });

    if (alreadyApplied) {
      return NextResponse.json(
        { success: false, message: "Anda sudah melamar pada lowongan magang ini" },
        { status: 400 }
      );
    }

    // 5. Create Application
    const newApplication = await Application.create({
      internshipId,
      participantId: profile._id,
      companyId: internship.companyId,
      status: "Submitted",
      notes: "",
    });

    // 6. Create Notification for the Company
    try {
      const company = await Company.findById(internship.companyId);
      if (company) {
        await Notification.create({
          userId: company.userId,
          title: "Lamaran Baru Masuk",
          content: `Peserta ${profile.fullName || guard.user.email} telah mengirimkan lamaran untuk posisi "${internship.title}".`,
        });
      }
    } catch (err) {
      console.error("Failed to create application notification:", err);
    }

    return NextResponse.json(
      {
        success: true,
        data: newApplication,
        message: "Lamaran magang berhasil dikirim",
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Apply internship error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}
