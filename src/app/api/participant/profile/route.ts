import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import ParticipantProfile from "@/models/ParticipantProfile";
import { rbacGuard } from "@/lib/rbac";

export async function GET(request: Request) {
  try {
    const guard = rbacGuard(request, ["Participant"]);
    if (!guard.authorized) {
      return guard.response;
    }

    await dbConnect();
    const profile = await ParticipantProfile.findOne({
      userId: guard.user.userId,
      isDeleted: false,
    });

    if (!profile) {
      return NextResponse.json(
        { success: false, message: "Profil tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: profile,
    });
  } catch (error: any) {
    console.error("Profile GET error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const guard = rbacGuard(request, ["Participant"]);
    if (!guard.authorized) {
      return guard.response;
    }

    await dbConnect();
    const body = await request.json();
    
    const {
      fullName,
      phone,
      address,
      city,
      province,
      university,
      major,
      semester,
      gpa,
      skills,
      experiences,
      portfolioLinks,
      cvUrl,
      ktpUrl,
      ktmUrl,
      sertifikatUrl,
    } = body;

    // Calculate completionPercentage
    let percentage = 0;

    // 1. Personal Info (20%)
    const hasPersonalInfo =
      fullName && fullName.trim() !== "" && fullName.trim() !== "-" &&
      phone && phone.trim() !== "" && phone.trim() !== "-" &&
      address && address.trim() !== "" && address.trim() !== "-" &&
      city && city.trim() !== "" && city.trim() !== "-" &&
      province && province.trim() !== "" && province.trim() !== "-";
    if (hasPersonalInfo) percentage += 20;

    // 2. Education Info (20%)
    const hasEducationInfo =
      university && university.trim() !== "" && university.trim() !== "-" &&
      major && major.trim() !== "" && major.trim() !== "-" &&
      semester && Number(semester) > 0 &&
      gpa && Number(gpa) > 0;
    if (hasEducationInfo) percentage += 20;

    // 3. Skills (15%)
    if (skills && Array.isArray(skills) && skills.length > 0) {
      percentage += 15;
    }

    // 4. Experiences (15%)
    if (experiences && Array.isArray(experiences) && experiences.length > 0) {
      percentage += 15;
    }

    // 5. CV Document (15%)
    if (cvUrl && cvUrl.trim() !== "" && cvUrl.trim() !== "-") {
      percentage += 15;
    }

    // 6. KTP Document (15%)
    if (ktpUrl && ktpUrl.trim() !== "" && ktpUrl.trim() !== "-") {
      percentage += 15;
    }

    // Find and update profile
    const updatedProfile = await ParticipantProfile.findOneAndUpdate(
      { userId: guard.user.userId, isDeleted: false },
      {
        fullName,
        phone,
        address,
        city,
        province,
        university,
        major,
        semester: Number(semester) || 1,
        gpa: Number(gpa) || 0,
        skills: skills || [],
        experiences: experiences || [],
        portfolioLinks: portfolioLinks || [],
        cvUrl: cvUrl || "",
        ktpUrl: ktpUrl || "",
        ktmUrl: ktmUrl || "",
        sertifikatUrl: sertifikatUrl || "",
        completionPercentage: percentage,
      },
      { new: true, runValidators: true }
    );

    if (!updatedProfile) {
      return NextResponse.json(
        { success: false, message: "Profil tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: updatedProfile,
    });
  } catch (error: any) {
    console.error("Profile PUT error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}
