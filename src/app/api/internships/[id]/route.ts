import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Internship from "@/models/Internship";
import Company from "@/models/Company";
import InternshipCategory from "@/models/InternshipCategory";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { success: false, message: "ID lowongan wajib diisi" },
        { status: 400 }
      );
    }

    // Fetch internship detail with relations
    const internship = await Internship.findOne({ _id: id, isDeleted: false })
      .populate({
        path: "companyId",
        select: "companyName logo description address slug website verificationStatus",
      })
      .populate({
        path: "categoryId",
        select: "name slug",
      });

    if (!internship) {
      return NextResponse.json(
        { success: false, message: "Lowongan magang tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: internship,
    });
  } catch (error: any) {
    console.error("Internship details fetch error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}
