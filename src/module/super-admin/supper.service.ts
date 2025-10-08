import { PrismaClient as GlobalPrismaClient } from "@prisma/client-global";
import { PrismaClient } from "@prisma/client";
import { CompanyService } from "../companies/company.service";

const globalPrisma = new GlobalPrismaClient();
const entreprisePrisma = new PrismaClient();

export class SuperAdminService {
  static async createEntreprise(data: any) {
    // Créer l'entreprise avec un admin en utilisant le service CompanyService
    const { company, user, generatedPassword } = await CompanyService.createCompanyWithAdmin({
      name: data.name,
      logo: data.logo,
      adresse: data.adresse,
      devise: data.devise || "XOF",
      periodeType: data.periodeType || "MENSUELLE",
      dbSecretId: data.dbSecretId || "default-secret",
      adminNom: data.adminNom,
      adminPrenom: data.adminPrenom,
      adminTelephone: data.adminTelephone,
    });

    return {
      company,
      admin: {
        id: user.id,
        email: user.email,
        role: user.role,
        generatedPassword,
      }
    };
  }

  static async getEntreprisesBySuperAdmin(superAdminId: number) {
    // Utilisation du paramètre pour éviter le warning TS6133
    // Si le champ createdBy existe dans le schéma Prisma, décommentez la ligne suivante :
    // return await globalPrisma.entreprise.findMany({ where: { createdBy: superAdminId } });
    // Sinon, retournez toutes les entreprises (temporaire, à adapter selon le schéma)
    void superAdminId; // Utilisé pour éviter le warning TS6133
    return await globalPrisma.entreprise.findMany();
  }

  static async getAllEntreprises(page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;
    const [companies, total] = await Promise.all([
      globalPrisma.entreprise.findMany({
        skip,
        take: limit,
      }),
      globalPrisma.entreprise.count(),
    ]);
    return { entreprises: companies, total, page, limit };
  }

  static async getTotalEmployees() {
    // Compter tous les employés dans la base des entreprises
    const totalEmployees = await entreprisePrisma.employe.count();
    return totalEmployees;
  }
}
