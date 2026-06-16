import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Company from "@/models/Company";
import CompanyDocument from "@/models/CompanyDocument";
import SystemSetting from "@/models/SystemSetting";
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

    const documents = await CompanyDocument.find({ companyId: company._id });

    return NextResponse.json({
      success: true,
      data: documents,
    });
  } catch (error: any) {
    console.error("Company documents GET error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const guard = rbacGuard(request, ["Company"]);
    if (!guard.authorized) {
      return guard.response;
    }

    await dbConnect();
    
    // Check verification timeline
    const settings = await SystemSetting.findOne();
    if (settings) {
      const now = new Date();
      if (now < settings.companyVerificationStart || now > settings.companyVerificationEnd) {
        return NextResponse.json(
          {
            success: false,
            message: `Masa unggah dokumen dan verifikasi sedang ditutup. Periode verifikasi: ${settings.companyVerificationStart.toLocaleDateString("id-ID")} s/d ${settings.companyVerificationEnd.toLocaleDateString("id-ID")}`,
          },
          { status: 400 }
        );
      }
    }

    const body = await request.json();
    const { documentType, fileUrl } = body;

    if (!documentType || !fileUrl) {
      return NextResponse.json(
        { success: false, message: "Tipe dokumen dan URL berkas wajib ditentukan" },
        { status: 400 }
      );
    }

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

    // Create or update company document
    const doc = await CompanyDocument.findOneAndUpdate(
      { companyId: company._id, documentType },
      { fileUrl, verificationStatus: "Pending" },
      { new: true, upsert: true }
    );

    // Also update company verificationStatus to Pending when they submit document
    company.verificationStatus = "Pending";
    await company.save();

    return NextResponse.json({
      success: true,
      data: doc,
      message: "Dokumen perusahaan berhasil disubmit untuk peninjauan",
    });
  } catch (error: any) {
    console.error("Company documents POST error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}
