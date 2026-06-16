import { NextResponse } from "next/server";
import { rbacGuard } from "@/lib/rbac";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const check = searchParams.get("check") || "participant";

    let allowedRoles: string[] = [];
    if (check === "admin") {
      allowedRoles = ["Super Admin"];
    } else if (check === "company") {
      allowedRoles = ["Company"];
    } else {
      allowedRoles = ["Participant", "Company", "Super Admin"];
    }

    const guard = rbacGuard(request, allowedRoles);
    if (!guard.authorized) {
      return guard.response;
    }

    return NextResponse.json({
      success: true,
      message: `Akses berhasil untuk peran ${guard.user?.role}`,
      data: {
        user: guard.user,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}
