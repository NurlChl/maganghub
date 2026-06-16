import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Company from "@/models/Company";
import Internship from "@/models/Internship";
import { rbacGuard } from "@/lib/rbac";

export async function GET(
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

    // 2. Fetch specific internship and ensure it belongs to the company
    const internship = await Internship.findOne({
      _id: id,
      companyId: company._id,
      isDeleted: false,
    });

    if (!internship) {
      return NextResponse.json(
        { success: false, message: "Lowongan magang tidak ditemukan atau Anda tidak berwenang mengaksesnya" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: internship,
    });
  } catch (error: any) {
    console.error("Company internship GET detail error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}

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

    // 2. Check if internship exists and belongs to company
    const internship = await Internship.findOne({
      _id: id,
      companyId: company._id,
      isDeleted: false,
    });

    if (!internship) {
      return NextResponse.json(
        { success: false, message: "Lowongan magang tidak ditemukan atau Anda tidak berwenang mengeditnya" },
        { status: 404 }
      );
    }

    const body = await request.json();
    const {
      title,
      description,
      requirements,
      benefits,
      quota,
      duration,
      location,
      workType,
      deadline,
      categoryId,
      status,
    } = body;

    // Update fields if provided
    if (title) {
      internship.title = title;
      // Re-generate slug if title changed
      let baseSlug = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "");
      internship.slug = `${baseSlug}-${Math.random().toString(36).substring(2, 7)}`;
    }
    if (description) internship.description = description;
    if (requirements) internship.requirements = requirements;
    if (benefits !== undefined) internship.benefits = benefits;
    if (quota) internship.quota = Number(quota);
    if (duration) internship.duration = Number(duration);
    if (location) internship.location = location;
    if (workType) internship.workType = workType;
    if (deadline) internship.deadline = new Date(deadline);
    if (categoryId) internship.categoryId = categoryId;
    if (status) internship.status = status;

    await internship.save();

    return NextResponse.json({
      success: true,
      data: internship,
      message: "Lowongan magang berhasil diperbarui",
    });
  } catch (error: any) {
    console.error("Company internship PUT error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}

export async function DELETE(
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

    // 2. Check if internship exists and belongs to company
    const internship = await Internship.findOne({
      _id: id,
      companyId: company._id,
      isDeleted: false,
    });

    if (!internship) {
      return NextResponse.json(
        { success: false, message: "Lowongan magang tidak ditemukan atau Anda tidak berwenang menghapusnya" },
        { status: 404 }
      );
    }

    // Soft delete
    internship.isDeleted = true;
    internship.deletedAt = new Date();
    internship.status = "Archived";
    await internship.save();

    return NextResponse.json({
      success: true,
      message: "Lowongan magang berhasil dihapus (soft-delete)",
    });
  } catch (error: any) {
    console.error("Company internship DELETE error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}
