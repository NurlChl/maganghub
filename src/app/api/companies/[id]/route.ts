import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Company from "@/models/Company";
import Internship from "@/models/Internship";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();
    const { id } = await params;

    const company = await Company.findOne({
      _id: id,
      isDeleted: false,
      verificationStatus: "Approved",
    });

    if (!company) {
      return NextResponse.json(
        { success: false, message: "Profil perusahaan tidak ditemukan" },
        { status: 404 }
      );
    }

    // Fetch active internships for this company
    const internships = await Internship.find({
      companyId: company._id,
      isDeleted: false,
      status: "Active",
    }).sort({ createdAt: -1 });

    return NextResponse.json({
      success: true,
      data: {
        company,
        internships,
      },
    });
  } catch (error: any) {
    console.error("Public company detail fetch error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}
