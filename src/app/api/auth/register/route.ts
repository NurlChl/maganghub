import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import User from "@/models/User";
import ParticipantProfile from "@/models/ParticipantProfile";
import Company from "@/models/Company";
import SystemSetting from "@/models/SystemSetting";
import { hashPassword } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    await dbConnect();
    const body = await request.json();
    const { email, password, role, fullName, companyName, province, city, district, address } = body;

    // Validate general inputs
    if (!email || !password || !role) {
      return NextResponse.json(
        { success: false, message: "Email, password, dan role wajib diisi" },
        { status: 400 }
      );
    }

    if (role !== "Participant" && role !== "Company") {
      return NextResponse.json(
        { success: false, message: "Role harus berupa Participant atau Company" },
        { status: 400 }
      );
    }

    // Check company registration timeline
    if (role === "Company") {
      const settings = await SystemSetting.findOne();
      if (settings) {
        const now = new Date();
        if (now < settings.companyRegStart || now > settings.companyRegEnd) {
          return NextResponse.json(
            {
              success: false,
              message: `Pendaftaran perusahaan baru sedang ditutup. Periode pendaftaran: ${settings.companyRegStart.toLocaleDateString("id-ID")} s/d ${settings.companyRegEnd.toLocaleDateString("id-ID")}`,
            },
            { status: 400 }
          );
        }
      }
    }

    // Check email uniqueness
    const existingUser = await User.findOne({ email, isDeleted: false });
    if (existingUser) {
      return NextResponse.json(
        { success: false, message: "Email sudah terdaftar" },
        { status: 400 }
      );
    }

    // Hash the password
    const hashedPassword = await hashPassword(password);

    // Create User
    const newUser = await User.create({
      email,
      passwordHash: hashedPassword,
      role,
      status: "Active",
      emailVerified: false,
    });

    // Handle Profile Creation based on Role
    if (role === "Participant") {
      if (!fullName) {
        // Cleanup if validation fails
        await User.deleteOne({ _id: newUser._id });
        return NextResponse.json(
          { success: false, message: "Nama lengkap wajib diisi untuk Peserta" },
          { status: 400 }
        );
      }

      await ParticipantProfile.create({
        userId: newUser._id,
        fullName,
        phone: "-",
        address: "-",
        city: "-",
        province: "-",
        university: "-",
        major: "-",
        semester: 1,
        gpa: 0,
        skills: [],
        experiences: [],
        portfolioLinks: [],
        completionPercentage: 0,
      });
    } else if (role === "Company") {
      if (!companyName) {
        // Cleanup if validation fails
        await User.deleteOne({ _id: newUser._id });
        return NextResponse.json(
          { success: false, message: "Nama perusahaan wajib diisi untuk Perusahaan" },
          { status: 400 }
        );
      }

      // Generate a unique slug for the company
      let slug = companyName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "");
      
      let exists = await Company.findOne({ slug });
      let counter = 1;
      while (exists) {
        const testSlug = `${slug}-${counter}`;
        const check = await Company.findOne({ slug: testSlug });
        if (!check) {
          slug = testSlug;
          break;
        }
        counter++;
      }

      await Company.create({
        userId: newUser._id,
        companyName,
        slug,
        description: "-",
        address: address || "-",
        province: province || "",
        city: city || "",
        district: district || "",
        verificationStatus: "Pending",
        verifiedBy: null,
        verifiedAt: null,
      });
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          id: newUser._id,
          email: newUser.email,
          role: newUser.role,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}
