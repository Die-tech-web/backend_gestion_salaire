import jwt from "jsonwebtoken";
const JWT_SECRET = process.env.JWT_SECRET || "defaultsecret";
function extractToken(req) {
    // Priority: Authorization header (Bearer) then Cookie header (various names)
    const authHeader = req.headers["authorization"] || req.headers["Authorization"];
    if (typeof authHeader === "string" && authHeader.startsWith("Bearer ")) {
        return authHeader.substring("Bearer ".length);
    }
    // Fallback: parse cookie header manually (no cookie-parser dependency)
    const cookieHeader = req.headers["cookie"]; // e.g., "token=...; other=..."
    if (typeof cookieHeader === "string") {
        const parts = cookieHeader.split(";").map((p) => p.trim());
        const cookieMap = new Map();
        for (const part of parts) {
            const eq = part.indexOf("=");
            if (eq > 0) {
                const k = part.substring(0, eq);
                const v = part.substring(eq + 1);
                cookieMap.set(k, decodeURIComponent(v));
            }
        }
        // Prefer role-specific cookies first, then fall back to generic names
        return (cookieMap.get("token_superadmin") ||
            cookieMap.get("token_admin") ||
            cookieMap.get("token_caissier") ||
            cookieMap.get("token") ||
            cookieMap.get("token_auth") ||
            null);
    }
    return null;
}
export function authMiddleware(req, res, next) {
    try {
        const token = extractToken(req);
        if (!token) {
            return res.status(401).json({ error: "Unauthorized" });
        }
        const decoded = jwt.verify(token, JWT_SECRET);
        // Attach user payload to request
        req.user = {
            id: decoded.id,
            email: decoded.email,
            role: decoded.role,
            entrepriseId: decoded.entrepriseId ?? null,
        };
        return next();
    }
    catch (error) {
        return res.status(401).json({ error: "Invalid or expired token" });
    }
}
export function authSuperAdminMiddleware(req, res, next) {
    try {
        const token = extractToken(req);
        if (!token) {
            return res.status(401).json({ error: "Unauthorized" });
        }
        const decoded = jwt.verify(token, JWT_SECRET);
        if (decoded.role !== "SUPERADMIN") {
            return res.status(403).json({ error: "Forbidden: super admin only" });
        }
        req.user = {
            id: decoded.id,
            email: decoded.email,
            role: decoded.role,
            entrepriseId: decoded.entrepriseId ?? null,
        };
        return next();
    }
    catch (error) {
        return res.status(401).json({ error: "Invalid or expired token" });
    }
}
//# sourceMappingURL=auth.middleware.js.map