export const COOKIE_NAMES = {
    GENERIC: "token",
    SUPERADMIN: "token_superadmin",
    ADMIN: "token_admin",
    CAISSIER: "token_caissier",
};
export function cookieNameForRole(role) {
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
export function setAuthCookies(res, role, token) {
    const options = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 60 * 60 * 1000,
        path: "/",
    };
    // Always set generic token for backward compatibility
    res.cookie(COOKIE_NAMES.GENERIC, token, options);
    // Also set a role-specific cookie for clarity
    const roleCookieName = cookieNameForRole(role);
    res.cookie(roleCookieName, token, options);
}
//# sourceMappingURL=cookies.js.map