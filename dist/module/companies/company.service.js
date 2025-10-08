import bcrypt from "bcrypt";
import { PrismaClient as GlobalPrismaClient } from "@prisma/client-global";
const globalPrisma = new GlobalPrismaClient();
export class CompanyService {
    static async createCompany(data) {
        const { name, logo, adresse, devise = "XOF", periodeType = "MENSUELLE", dbSecretId } = data;
        // Check if company with same name exists
        const existingCompany = await globalPrisma.entreprise.findFirst({
            where: { name },
        });
        if (existingCompany) {
            throw new Error("Company with this name already exists");
        }
        // Create company
        const company = await globalPrisma.entreprise.create({
            data: {
                name,
                logo: logo || null,
                adresse,
                devise,
                periodeType,
                dbSecretId,
            },
        });
        return company;
    }
    static async createCompanyWithAdmin(data) {
        const { name, logo, adresse, devise = "XOF", periodeType = "MENSUELLE", dbSecretId, adminNom, adminPrenom, adminEmail, adminPassword, adminTelephone } = data;
        // Check if user already exists
        const existingUser = await globalPrisma.user.findUnique({
            where: { email: adminEmail },
        });
        if (existingUser) {
            throw new Error("User with this email already exists");
        }
        // Check if company with same name exists
        const existingCompany = await globalPrisma.entreprise.findFirst({
            where: { name },
        });
        if (existingCompany) {
            throw new Error("Company with this name already exists");
        }
        // Hash password
        const hashedPassword = await bcrypt.hash(adminPassword, 10);
        // Create company and admin user in transaction
        const result = await globalPrisma.$transaction(async (tx) => {
            const company = await tx.entreprise.create({
                data: {
                    name,
                    logo: logo || null,
                    adresse,
                    devise,
                    periodeType,
                    dbSecretId,
                },
            });
            const user = await tx.user.create({
                data: {
                    nom: adminNom,
                    prenom: adminPrenom,
                    email: adminEmail,
                    telephone: adminTelephone || null,
                    password: hashedPassword,
                    role: "ADMIN",
                    entrepriseId: company.id,
                },
            });
            return { company, user };
        });
        return result;
    }
    static async getCompanies() {
        return await globalPrisma.entreprise.findMany({
            include: {
                users: {
                    select: {
                        id: true,
                        nom: true,
                        prenom: true,
                        email: true,
                        role: true,
                    },
                },
            },
        });
    }
    static async getCompanyById(id) {
        return await globalPrisma.entreprise.findUnique({
            where: { id },
            include: {
                users: {
                    select: {
                        id: true,
                        nom: true,
                        prenom: true,
                        email: true,
                        role: true,
                    },
                },
            },
        });
    }
}
//# sourceMappingURL=company.service.js.map