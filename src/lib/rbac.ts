import { NextResponse } from "next/server";
import { verifyRequest, TokenPayload } from "@/lib/auth";

export function checkRole(user: TokenPayload | null, allowedRoles: string[]): boolean {
  if (!user) return false;
  return allowedRoles.includes(user.role);
}

export type RBACGuardResult =
  | { authorized: true; response: null; user: TokenPayload }
  | { authorized: false; response: NextResponse; user: null };

/**
 * Validates request authorization and roles.
 * Returns pre-configured NextResponses (401/403) for easy routing control.
 */
export function rbacGuard(request: Request, allowedRoles: string[]): RBACGuardResult {
  const user = verifyRequest(request);
  
  if (!user) {
    return {
      authorized: false,
      response: NextResponse.json(
        { success: false, message: "Otentikasi diperlukan. Silakan masuk kembali." },
        { status: 401 }
      ),
      user: null,
    };
  }

  if (!allowedRoles.includes(user.role)) {
    return {
      authorized: false,
      response: NextResponse.json(
        { success: false, message: "Akses ditolak. Anda tidak memiliki izin untuk halaman/fitur ini." },
        { status: 403 }
      ),
      user: null,
    };
  }

  return {
    authorized: true,
    response: null,
    user,
  };
}
