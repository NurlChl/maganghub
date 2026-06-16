import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Company from "@/models/Company";
import Notification from "@/models/Notification";
import { rbacGuard } from "@/lib/rbac";

export async function GET(request: Request) {
  try {
    const guard = rbacGuard(request, ["Company"]);
    if (!guard.authorized) {
      return guard.response;
    }

    await dbConnect();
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

    return NextResponse.json({
      success: true,
      data: company,
    });
  } catch (error: any) {
    console.error("Company profile GET error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const guard = rbacGuard(request, ["Company"]);
    if (!guard.authorized) {
      return guard.response;
    }

    await dbConnect();
    const body = await request.json();
    const { companyName, website, logo, description, address, province, city, district, verificationStatus } = body;

    if (!companyName || !description || !address) {
      return NextResponse.json(
        { success: false, message: "Nama, deskripsi, dan alamat perusahaan wajib diisi" },
        { status: 400 }
      );
    }

    // Generate slug from name
    const slug = companyName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");

    const updatePayload: any = {
      companyName,
      slug,
      website: website || "",
      logo: logo || "",
      description,
      address,
      province: province || "",
      city: city || "",
      district: district || "",
    };

    if (verificationStatus) {
      updatePayload.verificationStatus = verificationStatus;
    }

    // Find and update or create
    const updatedCompany = await Company.findOneAndUpdate(
      { userId: guard.user.userId },
      updatePayload,
      { new: true, upsert: true }
    );

    // If status updated to Approved, notify the company
    if (verificationStatus === "Approved") {
      try {
        await Notification.create({
          userId: guard.user.userId,
          title: "Akun Perusahaan Diverifikasi",
          content: `Selamat! Berkas legalitas perusahaan "${companyName}" telah berhasil diverifikasi oleh administrator Kemnaker RI. Anda sekarang dapat menerbitkan program lowongan magang.`,
        });
      } catch (err) {
        console.error("Failed to create verification notification:", err);
      }
    }

    return NextResponse.json({
      success: true,
      data: updatedCompany,
      message: "Profil perusahaan berhasil diperbarui",
    });
  } catch (error: any) {
    console.error("Company profile PUT error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}
