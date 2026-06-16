import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Notification from "@/models/Notification";
import { rbacGuard } from "@/lib/rbac";

export async function GET(request: Request) {
  try {
    const guard = rbacGuard(request, ["Participant", "Company", "Super Admin"]);
    if (!guard.authorized) {
      return guard.response;
    }

    await dbConnect();

    // Fetch user notifications
    const notifications = await Notification.find({
      userId: guard.user.userId,
    }).sort({ createdAt: -1 });

    return NextResponse.json({
      success: true,
      data: notifications,
    });
  } catch (error: any) {
    console.error("Notifications GET error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const guard = rbacGuard(request, ["Participant", "Company", "Super Admin"]);
    if (!guard.authorized) {
      return guard.response;
    }

    await dbConnect();
    const body = await request.json();
    const { notificationId } = body;

    if (notificationId) {
      // Mark specific notification as read
      await Notification.findOneAndUpdate(
        { _id: notificationId, userId: guard.user.userId },
        { isRead: true }
      );
    } else {
      // Mark all user notifications as read
      await Notification.updateMany(
        { userId: guard.user.userId, isRead: false },
        { isRead: true }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Notifikasi berhasil diperbarui",
    });
  } catch (error: any) {
    console.error("Notifications PUT error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}
