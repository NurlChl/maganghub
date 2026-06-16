import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Internship from "@/models/Internship";
import { rbacGuard } from "@/lib/rbac";
import mongoose from "mongoose";
import { logActivity } from "@/lib/logger";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const guard = rbacGuard(request, ["Super Admin"]);
    if (!guard.authorized) {
      return guard.response;
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "ID Lowongan tidak valid" },
        { status: 400 }
      );
    }

    await dbConnect();
    const internship = await Internship.findOne({ _id: id, isDeleted: false });
    if (!internship) {
      return NextResponse.json(
        { success: false, message: "Lowongan tidak ditemukan" },
        { status: 404 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const { approve } = body;

    if (approve) {
      internship.isApproved = true;
      internship.approvedBy = new mongoose.Types.ObjectId(guard.user.userId);
      internship.approvedAt = new Date();
      internship.status = "Active";
    } else {
      internship.isApproved = false;
      internship.approvedBy = null;
      internship.approvedAt = null;
      internship.status = "Draft";
    }

    await internship.save();

    // Audit log
    try {
      const ip = request.headers.get("x-forwarded-for") || "";
      await logActivity({
        actorId: guard.user.userId,
        action: `${approve ? "Approve" : "Revoke"} Internship: ${internship.title}`,
        module: "Internship Verification",
        payload: { internshipId: id, title: internship.title, approve },
        ipAddress: ip,
      });
    } catch (err) {
      console.error("Failed to write audit log:", err);
    }

    return NextResponse.json({
      success: true,
      data: internship,
      message: approve ? "Lowongan berhasil diverifikasi & dipublikasikan" : "Status verifikasi lowongan dibatalkan",
    });
  } catch (error: any) {
    console.error("POST internship verify error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
