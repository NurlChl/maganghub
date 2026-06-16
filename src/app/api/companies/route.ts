import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Company from "@/models/Company";
import Internship from "@/models/Internship";

export async function GET(request: Request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";

    const query: any = {
      isDeleted: false,
      verificationStatus: "Approved",
    };

    if (search) {
      query.companyName = { $regex: search, $options: "i" };
    }

    const companies = await Company.find(query).sort({ companyName: 1 });

    return NextResponse.json({
      success: true,
      data: companies,
    });
  } catch (error: any) {
    console.error("Public companies fetch error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}
