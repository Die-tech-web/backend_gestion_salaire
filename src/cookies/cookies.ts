import type { Response } from "express";

export const COOKIE_NAMES = {
  GENERIC: "token",
  SUPERADMIN: "token_superadmin",
  ADMIN: "token_admin",
  CAISSIER: "token_caissier",
} as const;

export type RoleName = "SUPERADMIN" | "ADMIN" | "CAISSIER";

export function cookieNameForRole(role: RoleName): string {
  switch (role) {
    case "SUPERADMIN":
      return COOKIE_NAMES.SUPERADMIN;
    case "ADMIN":
      return COOKIE_NAMES.ADMIN;
    case "CAISSIER":
    default:
      return COOKIE_NAMES.CAISSIER;
  }
}

export function setAuthCookies(
  res: Response,
  role: RoleName,
  token: string
): void {
  const sameSiteValue = process.env.NODE_ENV === "production" ? "strict" : "lax";
  const options = {
    httpOnly: true,
    secure: false, // Allow non-HTTPS in development
    sameSite: sameSiteValue as "strict" | "lax" | "none",
    maxAge: 60 * 60 * 1000,
    path: "/",
  };

  // Always set generic token for backward compatibility
  res.cookie(COOKIE_NAMES.GENERIC, token, options);

  // Also set a role-specific cookie for clarity
  const roleCookieName = cookieNameForRole(role);
  res.cookie(roleCookieName, token, options);
}
