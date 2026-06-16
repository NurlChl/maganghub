import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import InternshipCategory from "@/models/InternshipCategory";
import { logActivity } from "@/lib/logger";
import { rbacGuard } from "@/lib/rbac";

export async function GET() {
  try {
    await dbConnect();
    const categories = await InternshipCategory.find().sort({ name: 1 });
    return NextResponse.json({
      success: true,
      data: categories,
    });
  } catch (error: any) {
    console.error("Categories fetch error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const guard = rbacGuard(request, ["Super Admin"]);
    if (!guard.authorized) {
      return guard.response;
    }

    await dbConnect();
    const body = await request.json();
    const { name } = body;

    if (!name || !name.trim()) {
      return NextResponse.json(
        { success: false, message: "Nama kategori wajib diisi" },
        { status: 400 }
      );
    }

    const trimmedName = name.trim();
    const slug = trimmedName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");

    // Check if category already exists
    const categoryExists = await InternshipCategory.findOne({ slug });
    if (categoryExists) {
      return NextResponse.json(
        { success: false, message: "Kategori dengan nama serupa sudah terdaftar" },
        { status: 400 }
      );
    }

    const newCategory = await InternshipCategory.create({
      name: trimmedName,
      slug,
    });

    // Write audit log
    try {
      const ip = request.headers.get("x-forwarded-for") || "";
      await logActivity({
        actorId: guard.user.userId,
        action: `Create Category: ${trimmedName}`,
        module: "Category Management",
        payload: { categoryId: newCategory._id, name: trimmedName, slug },
        ipAddress: ip,
      });
    } catch (err) {
      console.error("Failed to write audit log:", err);
    }

    return NextResponse.json(
      {
        success: true,
        data: newCategory,
        message: "Kategori berhasil ditambahkan",
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Category create error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}
