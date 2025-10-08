import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { PrismaClient as GlobalPrismaClient } from "@prisma/client-global";
const globalPrisma = new GlobalPrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || "defaultsecret";
export class AuthService {
    static async login(data) {
        const { email, password } = data;
        // Find user
        const user = await globalPrisma.user.findUnique({
            where: { email },
        });
        if (!user) {
            throw new Error("Invalid credentials");
        }
        // Check password
        const isValidPassword = await bcrypt.compare(password, user.password);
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