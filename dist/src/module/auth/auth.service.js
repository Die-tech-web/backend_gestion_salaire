import bcryptjs from "bcryptjs";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { PrismaClient as GlobalPrismaClient } from "@prisma/client-global";
const globalPrisma = new GlobalPrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || process.env.jwtSecret || "defaultsecret";
export class AuthService {
    static async login(data) {
        const { email, password } = data;
        // Normalize email to avoid case/whitespace mismatches
        const normalizedEmail = email.trim().toLowerCase();
        // Find user
        const user = await globalPrisma.user.findUnique({
            where: { email: normalizedEmail },
        });
        if (!user) {
            throw new Error("Invalid credentials");
        }
        // Check password with bcryptjs first, then fallback to native bcrypt
        let isValidPassword = await bcryptjs.compare(password, user.password);
        if (!isValidPassword) {
            try {
                isValidPassword = await bcrypt.compare(password, user.password);
            }
            catch {
                // ignore fallback error
            }
        }
        if (!isValidPassword) {
            throw new Error("Invalid credentials");
        }
        // Generate JWT
        const token = jwt.sign({
            id: user.id,
            email: user.email,
            role: user.role,
            entrepriseId: user.entrepriseId,
        }, JWT_SECRET, { expiresIn: "1h" });
        return {
            token,
            user: {
                id: user.id,
                email: user.email,
                role: user.role,
                entrepriseId: user.entrepriseId,
            },
        };
    }
}
//# sourceMappingURL=auth.service.js.map