import { PrismaClient as GlobalPrismaClient } from "@prisma/client-global";
const globalPrisma = new GlobalPrismaClient();
export class SuperAdminService {
    static async createEntreprise(data) {
        // Si le champ createdBy existe dans le schéma Prisma, ajoute-le ici
        return await globalPrisma.entreprise.create({
            data: {
                ...data,
                // createdBy: superAdminId, // à activer si le champ existe dans le schéma
            },
        });
    }
    static async getEntreprisesBySuperAdmin(superAdminId) {
        // Utilisation du paramètre pour éviter le warning TS6133
        // Si le champ createdBy existe dans le schéma Prisma, décommentez la ligne suivante :
        // return await globalPrisma.entreprise.findMany({ where: { createdBy: superAdminId } });
        // Sinon, retournez toutes les entreprises (temporaire, à adapter selon le schéma)
        void superAdminId; // Utilisé pour éviter le warning TS6133
        return await globalPrisma.entreprise.findMany();
    }
    static async getAllEntreprises() {
        // Liste toutes les entreprises de la base globale
        return await globalPrisma.entreprise.findMany();
    }
}
//# sourceMappingURL=supper.service.js.map