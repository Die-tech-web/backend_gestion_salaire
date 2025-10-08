import { PrismaClient } from "@prisma/client";
import { PrismaClient as GlobalPrismaClient } from "@prisma/client-global";
import { generateAvanceReceiptPDF } from "../../utils/pdfGenerator";

const entreprisePrisma = new PrismaClient();
const globalPrisma = new GlobalPrismaClient();

export type CreateAvanceDTO = {
  employeId: number;
  type: "AVANCE" | "PRET";
  montantDemande: number;
  motif?: string;
};

export type UpdateAvanceDTO = Partial<CreateAvanceDTO & {
  montantAccorde?: number;
  statut?: string;
  commentaires?: string;
}>;

export class AvancesService {
  static async createAvance(entrepriseId: number, data: CreateAvanceDTO) {
    const { employeId, type, montantDemande, motif } = data;

    // Verify employee belongs to entreprise
    const employe = await entreprisePrisma.employe.findFirst({
      where: { id: employeId, entrepriseId },
    });

    if (!employe) {
      throw new Error("Employé introuvable");
    }

    const avance = await entreprisePrisma.avance.create({
      data: {
        entrepriseId,
        employeId,
        type,
        montantDemande,
        motif,
      },
      include: {
        employe: true,
      },
    });

    return avance;
  }

  static async listAvances(entrepriseId: number, filters?: { employeId?: number; statut?: string; type?: string }, page: number = 1, limit: number = 10) {
    const where: any = { entrepriseId };
    if (filters?.employeId) where.employeId = filters.employeId;
    if (filters?.statut) where.statut = filters.statut;
    if (filters?.type) where.type = filters.type;

    const skip = (page - 1) * limit;
    const [avances, total] = await Promise.all([
      entreprisePrisma.avance.findMany({
        where,
        include: {
          employe: true,
        },
        orderBy: { dateDemande: "desc" },
        skip,
        take: limit,
      }),
      entreprisePrisma.avance.count({ where }),
    ]);

    return { avances, total, page, limit };
  }

  static async getAvance(entrepriseId: number, id: number) {
    const avance = await entreprisePrisma.avance.findFirst({
      where: { id, entrepriseId },
      include: {
        employe: true,
      },
    });

    if (!avance) {
      throw new Error("Avance introuvable");
    }

    return avance;
  }

  static async approveAvanceCaissier(entrepriseId: number, id: number, data: { montantAccorde?: number; commentaires?: string }, userId: string) {
    const existing = await entreprisePrisma.avance.findFirst({
      where: { id, entrepriseId },
    });

    if (!existing) {
      throw new Error("Avance introuvable");
    }

    if (existing.statut !== 'DEMANDE') {
      throw new Error("Cette avance ne peut plus être approuvée par le caissier");
    }

    const montantAccorde = data.montantAccorde || existing.montantDemande;

    const avance = await entreprisePrisma.avance.update({
      where: { id },
      data: {
        montantAccorde,
        statut: 'ACCEPTE_CAISSIER',
        commentaires: data.commentaires,
        approuvePar: userId,
        dateApprobation: new Date(),
      },
      include: {
        employe: true,
      },
    });

    // Generate PDF receipt
    const entreprise = await globalPrisma.entreprise.findUnique({
      where: { id: entrepriseId },
    });

    const companyName = entreprise ? entreprise.name : 'Entreprise XYZ';

    const pdfPath = await generateAvanceReceiptPDF(avance, companyName);
    await entreprisePrisma.avance.update({
      where: { id },
      data: { pdfPath },
    });

    return { ...avance, pdfPath };
  }

  static async approveAvanceAdmin(entrepriseId: number, id: number, data: { commentaires?: string }, userId: string) {
    const existing = await entreprisePrisma.avance.findFirst({
      where: { id, entrepriseId },
    });

    if (!existing) {
      throw new Error("Avance introuvable");
    }

    if (existing.statut !== 'ACCEPTE_CAISSIER') {
      throw new Error("Cette avance doit d'abord être approuvée par le caissier");
    }

    const avance = await entreprisePrisma.avance.update({
      where: { id },
      data: {
        statut: 'ACCEPTE_ADMIN',
        commentaires: data.commentaires,
        approuvePar: userId,
        dateApprobation: new Date(),
      },
      include: {
        employe: true,
      },
    });

    return avance;
  }

  static async rejectAvance(entrepriseId: number, id: number, data: { commentaires?: string }, userId: string) {
    const existing = await entreprisePrisma.avance.findFirst({
      where: { id, entrepriseId },
    });

    if (!existing) {
      throw new Error("Avance introuvable");
    }

    if (existing.statut !== 'DEMANDE' && existing.statut !== 'ACCEPTE_CAISSIER') {
      throw new Error("Cette avance ne peut plus être rejetée");
    }

    const avance = await entreprisePrisma.avance.update({
      where: { id },
      data: {
        statut: 'REJETE',
        commentaires: data.commentaires,
        approuvePar: userId,
        dateApprobation: new Date(),
      },
      include: {
        employe: true,
      },
    });

    return avance;
  }

  static async markAsRembourse(entrepriseId: number, id: number) {
    const existing = await entreprisePrisma.avance.findFirst({
      where: { id, entrepriseId },
    });

    if (!existing) {
      throw new Error("Avance introuvable");
    }

    if (existing.statut !== 'ACCEPTE_ADMIN') {
      throw new Error("Seule une avance approuvée peut être marquée comme remboursée");
    }

    const avance = await entreprisePrisma.avance.update({
      where: { id },
      data: {
        statut: 'REMBOURSE',
      },
      include: {
        employe: true,
      },
    });

    return avance;
  }

  static async getAvancesEmploye(entrepriseId: number, employeId: number) {
    const avances = await entreprisePrisma.avance.findMany({
      where: { entrepriseId, employeId },
      orderBy: { dateDemande: "desc" },
    });

    return avances;
  }

  static async getAvancesStats(entrepriseId: number) {
    const avances = await entreprisePrisma.avance.findMany({
      where: { entrepriseId },
    });

    const totalAvances = avances.length;
    const totalMontantAccorde = avances
      .filter(a => a.montantAccorde)
      .reduce((sum, a) => sum + Number(a.montantAccorde), 0);
    const avancesEnAttente = avances.filter(a => a.statut === "DEMANDE" || a.statut === "ACCEPTE_CAISSIER").length;
    const avancesApprouvees = avances.filter(a => a.statut === "ACCEPTE_ADMIN").length;
    const avancesRemboursees = avances.filter(a => a.statut === "REMBOURSE").length;

    return {
      totalAvances,
      totalMontantAccorde,
      avancesEnAttente,
      avancesApprouvees,
      avancesRemboursees,
    };
  }

  static async getAvancesNonRemboursees(entrepriseId: number, employeId?: number) {
    const where: any = {
      entrepriseId,
      statut: 'ACCEPTE_ADMIN'
    };

    if (employeId) {
      where.employeId = employeId;
    }

    const avances = await entreprisePrisma.avance.findMany({
      where,
      include: {
        employe: true,
      },
      orderBy: { dateApprobation: "asc" },
    });

    return avances;
  }
}