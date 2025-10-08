import bcrypt from "bcrypt";
import { PrismaClient as GlobalPrismaClient } from "@prisma/client-global";
import type {
  CompanyData,
  CreateCompanyData,
  CreateCaissierData,
} from "./company.model";
import crypto from "crypto";

const globalPrisma = new GlobalPrismaClient();

export class CompanyService {
  static async createCompany(data: CompanyData & { adminTelephone?: string }) {
    const {
      name,
      logo,
      adresse,
      devise = "XOF",
      periodeType = "MENSUELLE",
      dbSecretId,
      adminTelephone,
    } = data;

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
        adminTelephone,
      },
    });

    return company;
  }

  static async createCompanyWithAdmin(data: CreateCompanyData) {
    const {
      name,
      logo,
      adresse,
      devise = "XOF",
      periodeType = "MENSUELLE",
      dbSecretId,
      adminNom,
      adminPrenom,
      adminTelephone,
    } = data;

    // Générer email admin
    const adminEmail = `${adminPrenom.toLowerCase()}.${adminNom.toLowerCase()}@${name.toLowerCase()}.com`;
    // Générer mot de passe admin sécurisé
    const generatedPassword = crypto.randomBytes(8).toString("hex");

    // Vérifier si l'utilisateur existe déjà
    const existingUser = await globalPrisma.user.findUnique({
      where: { email: adminEmail },
    });
    if (existingUser) {
      throw new Error("User with this email already exists");
    }

    // Vérifier si l'entreprise existe déjà
    const existingCompany = await globalPrisma.entreprise.findFirst({
      where: { name },
    });
    if (existingCompany) {
      throw new Error("Company with this name already exists");
    }

    // Créer l'entreprise avec adminTelephone
    const company = await globalPrisma.entreprise.create({
      data: {
        name,
        logo: logo || null,
        adresse,
        devise,
        periodeType,
        dbSecretId,
        adminTelephone,
      },
    });

    // Hasher le mot de passe admin
    const hashedPassword = await bcrypt.hash(generatedPassword, 10);

    // Créer l'admin lié à l'entreprise
    const user = await globalPrisma.user.create({
      data: {
        nom: adminNom,
        prenom: adminPrenom,
        email: adminEmail,
        telephone: adminTelephone,
        password: hashedPassword,
        role: "ADMIN",
        entrepriseId: company.id,
      },
    });

    return { company, user, generatedPassword };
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

  static async getCompanyById(id: number) {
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

  static async getEmployeesByCompany(companyId: number, page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;
    const [employees, total] = await Promise.all([
      globalPrisma.user.findMany({
        where: { entrepriseId: companyId },
        select: {
          id: true,
          nom: true,
          prenom: true,
          email: true,
          telephone: true,
          role: true,
        },
        orderBy: { nom: 'asc' },
        skip,
        take: limit,
      }),
      globalPrisma.user.count({
        where: { entrepriseId: companyId },
      }),
    ]);
    return { employes: employees, total, page, limit };
  }

  static generatePassword(): string {
    return crypto.randomBytes(8).toString("hex");
  }

  static async createAdmin(data: {
    nom: string;
    prenom: string;
    email: string;
    telephone: string;
    password: string;
    role: "ADMIN";
    entrepriseId: number;
  }) {
    const hashedPassword = await bcrypt.hash(data.password, 10);
    const admin = await globalPrisma.user.create({
      data: {
        nom: data.nom,
        prenom: data.prenom,
        email: data.email,
        telephone: data.telephone,
        password: hashedPassword,
        role: data.role,
        entrepriseId: data.entrepriseId,
      },
    });
    return admin;
  }

  static async addCaissierToCompany(
    companyId: number,
    caissierData: CreateCaissierData
  ) {
    const { caissierNom, caissierPrenom, caissierTelephone } = caissierData;

    // Vérifier que l'entreprise existe
    const company = await globalPrisma.entreprise.findUnique({
      where: { id: companyId },
    });
    if (!company) {
      throw new Error("Entreprise introuvable");
    }

    // Générer email caissier
    const caissierEmail = `${caissierPrenom.toLowerCase()}.${caissierNom.toLowerCase()}@${company.name.toLowerCase()}-caissier.com`;
    // Générer mot de passe sécurisé
    const generatedPassword = crypto.randomBytes(8).toString("hex");
    const hashedPassword = await bcrypt.hash(generatedPassword, 10);

    // Créer l'utilisateur caissier
    const caissier = await globalPrisma.user.create({
      data: {
        nom: caissierNom,
        prenom: caissierPrenom,
        telephone: caissierTelephone,
        email: caissierEmail,
        password: hashedPassword,
        role: "CAISSIER",
        entrepriseId: companyId,
      },
    });

    return {
      caissier,
      credentials: {
        email: caissierEmail,
        password: generatedPassword,
      },
    };
  }
}
