import bcrypt from "bcryptjs";
import { PrismaClient as GlobalPrismaClient } from "@prisma/client-global";
const globalPrisma = new GlobalPrismaClient();
export class RegisterService {
    static async register(data) {
        const { nom, prenom, email, telephone, password, role, entrepriseId } = data;
        // Check if user already exists
        const existingUser = await globalPrisma.user.findUnique({
            where: { email },
        });
        if (existingUser) {
            throw new Error("User already exists");
        }
        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);
        // Create user
        const user = await globalPrisma.user.create({
            data: {
                nom,
                prenom,
                email,
                telephone,
                password: hashedPassword,
                role,
                entrepriseId: entrepriseId !== undefined ? Number(entrepriseId) : undefined,
            },
        });
        return user;
    }
}
//# sourceMappingURL=register.service.js.map