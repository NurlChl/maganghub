import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Company from "@/models/Company";
import Internship from "@/models/Internship";
import InternshipCategory from "@/models/InternshipCategory";
import SystemSetting from "@/models/SystemSetting";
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

    // 2. Fetch all company internships
    const internships = await Internship.find({
      companyId: company._id,
      isDeleted: false,
    })
      .populate({
        path: "categoryId",
        select: "name slug",
      })
      .sort({ createdAt: -1 });

    return NextResponse.json({
      success: true,
      data: internships,
    });
  } catch (error: any) {
    console.error("Company internships GET error:", error);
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

    // 1. Get Company Profile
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

    // Check global settings
    const settings = await SystemSetting.findOne();
    if (settings) {
      const now = new Date();
      if (now < settings.lokerPublishStart || now > settings.lokerPublishEnd) {
        return NextResponse.json(
          {
            success: false,
            message: `Masa unggah lowongan magang sedang ditutup. Periode unggah: ${settings.lokerPublishStart.toLocaleDateString("id-ID")} s/d ${settings.lokerPublishEnd.toLocaleDateString("id-ID")}`,
          },
          { status: 400 }
        );
      }

      // Check max loker limit
      const count = await Internship.countDocuments({
        companyId: company._id,
        period: settings.activePeriod,
        isDeleted: false,
      });
      if (count >= settings.maxLokerPerCompany) {
        return NextResponse.json(
          {
            success: false,
            message: `Batas maksimal unggah lowongan untuk periode ini (${settings.maxLokerPerCompany} lowongan) telah tercapai. Anda tidak dapat mengunggah lebih banyak lowongan pada periode ini.`,
          },
          { status: 400 }
        );
      }
    }

    const body = await request.json();
    const {
      title,
      description,
      requirements,
      benefits,
      quota,
      location,
      province,
      city,
      district,
      addressDetail,
      workType,
      deadline,
      categoryId,
    } = body;

    if (!title || !description || !requirements || !quota || !province || !city || !district || !addressDetail || !categoryId || !deadline) {
      return NextResponse.json(
        { success: false, message: "Semua kolom wajib diisi (termasuk lokasi terstruktur & alamat penempatan) kecuali benefit" },
        { status: 400 }
      );
    }

    // Verify category exists
    const categoryExists = await InternshipCategory.findById(categoryId);
    if (!categoryExists) {
      return NextResponse.json(
        { success: false, message: "Kategori tidak valid" },
        { status: 400 }
      );
    }

    // Create unique slug
    let baseSlug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");
    
    // Add unique identifier to avoid collisions
    const slug = `${baseSlug}-${Math.random().toString(36).substring(2, 7)}`;

    const autoVerify = settings ? settings.autoVerifyLoker : false;
    const finalDuration = settings ? settings.defaultInternshipDuration : 6;
    const activePeriodName = settings ? settings.activePeriod : "Periode Ganjil 2026";

    const newInternship = await Internship.create({
      companyId: company._id,
      categoryId,
      title,
      slug,
      description,
      requirements,
      benefits: benefits || "",
      quota: Number(quota),
      duration: finalDuration,
      location: location || `${district}, ${city}, ${province}`,
      province: province || "",
      city: city || "",
      district: district || "",
      addressDetail: addressDetail || "",
      workType: workType || "Onsite",
      deadline: new Date(deadline),
      status: autoVerify ? "Active" : "Draft",
      isApproved: autoVerify,
      approvedBy: null,
      approvedAt: autoVerify ? new Date() : null,
      period: activePeriodName,
    });

    return NextResponse.json(
      {
        success: true,
        data: newInternship,
        message: "Lowongan magang berhasil dibuat",
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Company internship POST error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}
