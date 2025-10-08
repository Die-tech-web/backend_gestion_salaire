import { PrismaClient } from "@prisma/client";
const entreprisePrisma = new PrismaClient();
export class EmployerService {
    static async createEmploye(entrepriseId, data) {
        const { nom, prenom, typeContrat, salaireBase, poste, dateEmbauche, coordonneesBancaires, } = data;
        const employe = await entreprisePrisma.employe.create({
            data: {
                entrepriseId,
                nom,
                prenom,
                typeContrat,
                salaireBase,
                poste,
                dateEmbauche: new Date(dateEmbauche),
                coordonneesBancaires: coordonneesBancaires ?? undefined,
            },
        });
        return employe;
    }
    static async listEmployes(entrepriseId) {
        return await entreprisePrisma.employe.findMany({
            where: { entrepriseId },
            orderBy: { id: "asc" },
        });
    }
    static async updateEmploye(entrepriseId, id, data) {
        // Verify ownership
        const existing = await entreprisePrisma.employe.findFirst({
            where: { id, entrepriseId },
        });
        if (!existing) {
            throw new Error("Employé introuvable");
        }
        const payload = { ...data };
        if (data.dateEmbauche)
            payload.dateEmbauche = new Date(data.dateEmbauche);
        if (data.dateDesactivation !== undefined) {
            payload.dateDesactivation = data.dateDesactivation
                ? new Date(data.dateDesactivation)
                : null;
        }
        return await entreprisePrisma.employe.update({
            where: { id },
            data: payload,
        });
    }
    static async deleteEmploye(entrepriseId, id) {
        // Verify ownership
        const existing = await entreprisePrisma.employe.findFirst({
            where: { id, entrepriseId },
        });
        if (!existing) {
            throw new Error("Employé introuvable");
        }
        return await entreprisePrisma.employe.delete({
            where: { id },
        });
    }
}
//# sourceMappingURL=employer.service.js.map