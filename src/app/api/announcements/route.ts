import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Announcement from "@/models/Announcement";
import { logActivity } from "@/lib/logger";
import { rbacGuard } from "@/lib/rbac";

export async function GET() {
  try {
    await dbConnect();
    const announcements = await Announcement.find({ active: true }).sort({ createdAt: -1 });
    return NextResponse.json({
      success: true,
      data: announcements,
    });
  } catch (error: any) {
    console.error("Public announcements fetch error:", error);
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
    const { title, content, active } = body;

    if (!title || !content) {
      return NextResponse.json(
        { success: false, message: "Judul dan konten pengumuman wajib diisi" },
        { status: 400 }
      );
    }

    const newAnnouncement = await Announcement.create({
      title,
      content,
      active: active !== undefined ? active : true,
    });

    // Write audit log
    try {
      const ip = request.headers.get("x-forwarded-for") || "";
      await logActivity({
        actorId: guard.user.userId,
        action: `Create Announcement: ${title}`,
        module: "Announcement Management",
        payload: { announcementId: newAnnouncement._id, title },
        ipAddress: ip,
      });
    } catch (err) {
      console.error("Failed to write audit log:", err);
    }

    return NextResponse.json(
      {
        success: true,
        data: newAnnouncement,
        message: "Pengumuman berhasil dipublikasikan",
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Announcement create error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}
