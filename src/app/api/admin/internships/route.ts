import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Internship from "@/models/Internship";
import Company from "@/models/Company";
import InternshipCategory from "@/models/InternshipCategory";
import { logActivity } from "@/lib/logger";
import { rbacGuard } from "@/lib/rbac";

export async function GET(request: Request) {
  try {
    const guard = rbacGuard(request, ["Super Admin"]);
    if (!guard.authorized) {
      return guard.response;
    }

    await dbConnect();

    // Register relations
    const _dummyComp = Company;
    const _dummyCat = InternshipCategory;

    const internships = await Internship.find({ isDeleted: false })
      .populate({
        path: "companyId",
        select: "companyName logo slug website",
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
    console.error("Admin internships GET error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const guard = rbacGuard(request, ["Super Admin"]);
    if (!guard.authorized) {
      return guard.response;
    }

    await dbConnect();
    const { searchParams } = new URL(request.url);
    const internshipId = searchParams.get("id");

    if (!internshipId) {
      return NextResponse.json(
        { success: false, message: "ID lowongan wajib ditentukan" },
        { status: 400 }
      );
    }

    const internship = await Internship.findById(internshipId);
    if (!internship) {
      return NextResponse.json(
        { success: false, message: "Lowongan magang tidak ditemukan" },
        { status: 404 }
      );
    }

    // Soft delete
    internship.isDeleted = true;
    internship.deletedAt = new Date();
    internship.status = "Archived";
    await internship.save();

    // Audit log
    try {
      const ip = request.headers.get("x-forwarded-for") || "";
      await logActivity({
        actorId: guard.user.userId,
        action: `Delete Internship: ${internship.title}`,
        module: "Internship Management",
        payload: { internshipId, title: internship.title },
        ipAddress: ip,
      });
    } catch (err) {
      console.error("Failed to write audit log:", err);
    }

    return NextResponse.json({
      success: true,
      message: "Lowongan magang berhasil dihapus oleh Administrator",
    });
  } catch (error: any) {
    console.error("Admin internship DELETE error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}
