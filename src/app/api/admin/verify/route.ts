import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Company from "@/models/Company";
import Notification from "@/models/Notification";
import { logActivity } from "@/lib/logger";
import mongoose from "mongoose";
import { rbacGuard } from "@/lib/rbac";

export async function POST(request: Request) {
  try {
    const guard = rbacGuard(request, ["Super Admin"]);
    if (!guard.authorized) {
      return guard.response;
    }

    await dbConnect();
    const body = await request.json();
    const { companyId, status } = body;

    if (!companyId || !status) {
      return NextResponse.json(
        { success: false, message: "ID Perusahaan dan status wajib ditentukan" },
        { status: 400 }
      );
    }

    if (status !== "Approved" && status !== "Rejected") {
      return NextResponse.json(
        { success: false, message: "Status tidak valid" },
        { status: 400 }
      );
    }

    const company = await Company.findById(companyId);
    if (!company) {
      return NextResponse.json(
        { success: false, message: "Perusahaan tidak ditemukan" },
        { status: 404 }
      );
    }

    // Update status
    company.verificationStatus = status;
    company.verifiedBy = new mongoose.Types.ObjectId(guard.user.userId);
    company.verifiedAt = new Date();
    await company.save();

    // Notify company user
    try {
      await Notification.create({
        userId: company.userId,
        title: `Verifikasi Perusahaan ${status === "Approved" ? "Disetujui" : "Ditolak"}`,
        content: status === "Approved"
          ? `Selamat! Pendaftaran kemitraan perusahaan "${company.companyName}" telah disetujui oleh Administrator Kemnaker RI. Anda sekarang dapat menerbitkan program lowongan magang.`
          : `Mohon maaf, pendaftaran kemitraan perusahaan "${company.companyName}" telah ditolak karena berkas pendukung tidak sesuai regulasi. Silakan perbarui berkas legalitas Anda.`,
      });
    } catch (err) {
      console.error("Failed to notify company:", err);
    }

    // Write audit log
    try {
      // Try to read IP Address from headers
      const ip = request.headers.get("x-forwarded-for") || "";
      await logActivity({
        actorId: guard.user.userId,
        action: `Verify Company: ${status}`,
        module: "Company Verification",
        payload: { companyId, companyName: company.companyName, status },
        ipAddress: ip,
      });
    } catch (err) {
      console.error("Failed to write audit log:", err);
    }

    return NextResponse.json({
      success: true,
      data: company,
      message: `Perusahaan berhasil ${status === "Approved" ? "disetujui" : "ditolak"}`,
    });
  } catch (error: any) {
    console.error("Admin verify company error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}
