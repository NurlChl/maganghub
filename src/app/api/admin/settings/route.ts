import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import SystemSetting from "@/models/SystemSetting";
import { rbacGuard } from "@/lib/rbac";
import { logActivity } from "@/lib/logger";

async function getOrCreateSettings() {
  let settings = await SystemSetting.findOne();
  if (!settings) {
    settings = await SystemSetting.create({
      activePeriod: "Periode Ganjil 2026",
      companyRegStart: new Date("2026-06-01"),
      companyRegEnd: new Date("2026-06-30"),
      companyVerificationStart: new Date("2026-06-01"),
      companyVerificationEnd: new Date("2026-07-15"),
      lokerPublishStart: new Date("2026-06-15"),
      lokerPublishEnd: new Date("2026-07-31"),
      applyStart: new Date("2026-07-01"),
      applyEnd: new Date("2026-08-31"),
      autoVerifyLoker: false,
      maxLokerPerCompany: 5,
      defaultInternshipDuration: 6,
    });
  }
  return settings;
}

export async function GET(request: Request) {
  try {
    await dbConnect();
    const settings = await getOrCreateSettings();
    return NextResponse.json({
      success: true,
      data: settings,
    });
  } catch (error: any) {
    console.error("GET SystemSettings error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Internal server error" },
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
    
    let settings = await SystemSetting.findOne();
    if (!settings) {
      settings = new SystemSetting();
    }

    if (body.activePeriod !== undefined) settings.activePeriod = body.activePeriod;
    if (body.companyRegStart !== undefined) settings.companyRegStart = new Date(body.companyRegStart);
    if (body.companyRegEnd !== undefined) settings.companyRegEnd = new Date(body.companyRegEnd);
    if (body.companyVerificationStart !== undefined) settings.companyVerificationStart = new Date(body.companyVerificationStart);
    if (body.companyVerificationEnd !== undefined) settings.companyVerificationEnd = new Date(body.companyVerificationEnd);
    if (body.lokerPublishStart !== undefined) settings.lokerPublishStart = new Date(body.lokerPublishStart);
    if (body.lokerPublishEnd !== undefined) settings.lokerPublishEnd = new Date(body.lokerPublishEnd);
    if (body.applyStart !== undefined) settings.applyStart = new Date(body.applyStart);
    if (body.applyEnd !== undefined) settings.applyEnd = new Date(body.applyEnd);
    if (body.autoVerifyLoker !== undefined) settings.autoVerifyLoker = Boolean(body.autoVerifyLoker);
    if (body.maxLokerPerCompany !== undefined) settings.maxLokerPerCompany = Number(body.maxLokerPerCompany);
    if (body.defaultInternshipDuration !== undefined) settings.defaultInternshipDuration = Number(body.defaultInternshipDuration);

    await settings.save();

    // Audit log
    try {
      const ip = request.headers.get("x-forwarded-for") || "";
      await logActivity({
        actorId: guard.user.userId,
        action: `Update System Settings`,
        module: "System Settings",
        payload: { activePeriod: settings.activePeriod, maxLokerPerCompany: settings.maxLokerPerCompany, defaultInternshipDuration: settings.defaultInternshipDuration },
        ipAddress: ip,
      });
    } catch (err) {
      console.error("Failed to write audit log:", err);
    }

    return NextResponse.json({
      success: true,
      data: settings,
      message: "Pengaturan sistem berhasil diperbarui",
    });
  } catch (error: any) {
    console.error("POST SystemSettings error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
