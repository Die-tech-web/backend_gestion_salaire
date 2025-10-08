import { PrismaClient } from "@prisma/client";
import { PrismaClient as GlobalPrismaClient } from "@prisma/client-global";
import { generateBulletinPDF } from "../../utils/pdfGenerator";
import { AvancesService } from "../avances/avances.service";
import { CongesService } from "../conges/conges.service";

const entreprisePrisma = new PrismaClient();
const globalPrisma = new GlobalPrismaClient();

export type CreateBulletinDTO = {
  employeId: number;
  payRunId?: number;
  mois: string;
  salaireBase: number;
  primes?: number;
  deductions?: number;
  heuresTravaillees?: number; // Pour les honoraires
};

export type UpdateBulletinDTO = Partial<CreateBulletinDTO & { salaireNet?: number }>;

export class BulletinSalaireService {
  static async createBulletin(entrepriseId: number, data: CreateBulletinDTO) {
    const {
      employeId,
      payRunId,
      mois,
      salaireBase,
      primes = 0,
      deductions = 0,
      heuresTravaillees,
    } = data;

    // Check if bulletin already exists for this employee and month
    const existing = await entreprisePrisma.bulletinSalaire.findUnique({
      where: {
        employeId_mois: {
          employeId,
          mois,
        },
      },
    });

    if (existing) {
      throw new Error("Un bulletin existe déjà pour cet employé ce mois-ci");
    }

    // Get employee details to calculate salary
    const employe = await entreprisePrisma.employe.findUnique({
      where: { id: employeId },
    });

    if (!employe) {
      throw new Error("Employé introuvable");
    }

    // Calculate salaireNet based on contract type
    let salaireNet = 0;
    let finalSalaireBase = salaireBase;
    let actualHeuresTravaillees = heuresTravaillees || 0;

    if (employe.typeContrat === 'HONORAIRE') {
      // Pour honoraires: salaireBase = taux horaire, heuresParDefaut = nombre d'heures par défaut
      const employeWithHeures = employe as any;
      if (!employeWithHeures.heuresParDefaut || employeWithHeures.heuresParDefaut <= 0) {
        throw new Error(`Le nombre d'heures par défaut n'est pas défini pour l'employé ${employe.prenom} ${employe.nom}`);
      }

      actualHeuresTravaillees = employeWithHeures.heuresParDefaut;
      finalSalaireBase = salaireBase * actualHeuresTravaillees;
      salaireNet = finalSalaireBase + primes - deductions;
    } else {
      // Pour FIXE et JOURNALIER: salaireBase est le salaire mensuel
      salaireNet = salaireBase + primes - deductions;
    }

    // Calculate leave deductions for this month
    const congesDeduction = await this.calculateCongesDeduction(entrepriseId, employeId, mois, salaireNet);

    // Calculate advances to deduct
    const avancesDeduites = await this.calculateAvancesDeduction(entrepriseId, employeId, mois);

    // Apply deductions
    salaireNet = salaireNet - congesDeduction - avancesDeduites;

    const bulletin = await entreprisePrisma.bulletinSalaire.create({
      data: {
        entrepriseId,
        employeId,
        payRunId,
        mois,
        salaireNet,
        salaireBase: finalSalaireBase,
        primes: primes || null,
        deductions: deductions || null,
        avancesDeduites: avancesDeduites || null,
        heuresTravaillees: employe.typeContrat === 'HONORAIRE' ? actualHeuresTravaillees : null,
      } as any,
      include: {
        employe: true,
        payRun: true,
        payments: true,
      },
    });

    // Get company name
    const entreprise = await globalPrisma.entreprise.findUnique({
      where: { id: entrepriseId },
    });

    const companyName = entreprise ? entreprise.name : 'Entreprise XYZ';

    // Generate PDF (optional - don't fail if PDF generation fails)
    try {
      const pdfPath = await generateBulletinPDF(bulletin, companyName);
      await entreprisePrisma.bulletinSalaire.update({
        where: { id: bulletin.id },
        data: { pdfPath },
      });
      return { ...bulletin, pdfPath };
    } catch (pdfError) {
      console.error('Erreur lors de la génération du PDF du bulletin:', pdfError);
      // Return bulletin without PDF path
      return bulletin;
    }
  }

  static async listBulletins(entrepriseId: number, filters?: { employeId?: number; mois?: string; statut?: string }, page: number = 1, limit: number = 10) {
    const where: any = { entrepriseId };
    if (filters?.employeId) where.employeId = filters.employeId;
    if (filters?.mois) where.mois = filters.mois;
    if (filters?.statut) where.statut = filters.statut;

    const skip = (page - 1) * limit;
    const [bulletins, total] = await Promise.all([
      entreprisePrisma.bulletinSalaire.findMany({
        where,
        include: {
          employe: true,
          payRun: true,
          payments: true,
        },
        orderBy: { dateGeneration: "desc" },
        skip,
        take: limit,
      }),
      entreprisePrisma.bulletinSalaire.count({ where }),
    ]);

    return { bulletins, total, page, limit };
  }

  static async getBulletin(entrepriseId: number, id: number) {
    const bulletin = await entreprisePrisma.bulletinSalaire.findFirst({
      where: { id, entrepriseId },
      include: {
        employe: true,
        payRun: true,
        payments: true,
      },
    });

    if (!bulletin) {
      throw new Error("Bulletin introuvable");
    }

    return bulletin;
  }

  static async updateBulletin(entrepriseId: number, id: number, data: UpdateBulletinDTO) {
    const existing = await entreprisePrisma.bulletinSalaire.findFirst({
      where: { id, entrepriseId },
      include: { employe: true },
    });

    if (!existing) {
      throw new Error("Bulletin introuvable");
    }

    // Recalculate salaireNet if primes or deductions changed
    let updateData = { ...data };

    if (data.primes !== undefined || data.deductions !== undefined || data.salaireBase !== undefined) {
      const salaireBase = data.salaireBase !== undefined ? data.salaireBase : Number(existing.salaireBase);
      const primes = data.primes !== undefined ? data.primes : Number(existing.primes || 0);
      const deductions = data.deductions !== undefined ? data.deductions : Number(existing.deductions || 0);

      updateData.salaireNet = salaireBase + primes - deductions;
    }

    const bulletin = await entreprisePrisma.bulletinSalaire.update({
      where: { id },
      data: updateData,
      include: {
        employe: true,
        payRun: true,
        payments: true,
      },
    });

    // Regenerate PDF if needed
    if (Object.keys(updateData).some(key => key !== 'pdfPath')) {
      // Get company name
      const entreprise = await globalPrisma.entreprise.findUnique({
        where: { id: entrepriseId },
      });

      const companyName = entreprise ? entreprise.name : 'Entreprise XYZ';

      try {
        const pdfPath = await generateBulletinPDF(bulletin, companyName);
        await entreprisePrisma.bulletinSalaire.update({
          where: { id },
          data: { pdfPath },
        });
        bulletin.pdfPath = pdfPath;
      } catch (pdfError) {
        console.error('Erreur lors de la régénération du PDF du bulletin:', pdfError);
        // Continue without updating PDF path
      }
    }

    return bulletin;
  }

  static async deleteBulletin(entrepriseId: number, id: number) {
    const existing = await entreprisePrisma.bulletinSalaire.findFirst({
      where: { id, entrepriseId },
    });

    if (!existing) {
      throw new Error("Bulletin introuvable");
    }

    return await entreprisePrisma.bulletinSalaire.delete({
      where: { id },
    });
  }

  static async getBulletinStats(entrepriseId: number) {
    const bulletins = await entreprisePrisma.bulletinSalaire.findMany({
      where: { entrepriseId },
      include: { payments: true },
    });

    const totalBulletins = bulletins.length;
    const totalSalaireNet = bulletins.reduce((sum, b) => sum + Number(b.salaireNet), 0);
    const totalPayments = bulletins.reduce((sum, b) => sum + b.payments.reduce((pSum, p) => pSum + Number(p.montant), 0), 0);

    return {
      totalBulletins,
      totalSalaireNet,
      totalPayments,
      remainingToPay: totalSalaireNet - totalPayments,
    };
  }

  static async approveBulletin(entrepriseId: number, id: number) {
    const existing = await entreprisePrisma.bulletinSalaire.findFirst({
      where: { id, entrepriseId },
    });

    if (!existing) {
      throw new Error("Bulletin introuvable");
    }

    if (existing.statut !== 'BROUILLON') {
      throw new Error("Seul un bulletin en brouillon peut être approuvé");
    }

    const bulletin = await entreprisePrisma.bulletinSalaire.update({
      where: { id },
      data: { statut: 'APPROUVE' },
      include: {
        employe: true,
        payRun: true,
        payments: true,
      },
    });

    return bulletin;
  }

  static async closeBulletin(entrepriseId: number, id: number) {
    const existing = await entreprisePrisma.bulletinSalaire.findFirst({
      where: { id, entrepriseId },
      include: { payments: true },
    });

    if (!existing) {
      throw new Error("Bulletin introuvable");
    }

    if (existing.statut === 'BROUILLON') {
      throw new Error("Un bulletin en brouillon ne peut pas être clôturé");
    }

    if (existing.statut === 'CLOTURE') {
      throw new Error("Le bulletin est déjà clôturé");
    }

    // Check if fully paid
    const totalPaid = existing.payments.reduce((sum, p) => sum + Number(p.montant), 0);
    const salaireNet = Number(existing.salaireNet);

    if (totalPaid < salaireNet) {
      throw new Error("Le bulletin ne peut être clôturé que s'il est entièrement payé");
    }

    const bulletin = await entreprisePrisma.bulletinSalaire.update({
      where: { id },
      data: { statut: 'CLOTURE' },
      include: {
        employe: true,
        payRun: true,
        payments: true,
      },
    });

    return bulletin;
  }

  static async calculateCongesDeduction(entrepriseId: number, employeId: number, mois: string, salaireBrut: number): Promise<number> {
    try {
      // Parse month (format: YYYY-MM)
      const [year, month] = mois.split('-').map(Number);
      const dateDebut = new Date(year, month - 1, 1);
      const dateFin = new Date(year, month, 0); // Last day of month

      // Get approved leaves for this month
      const conges = await CongesService.getCongesPeriode(entrepriseId, dateDebut, dateFin);

      // Filter leaves for this employee
      const employeConges = conges.filter(conge => conge.employeId === employeId);

      if (employeConges.length === 0) {
        return 0;
      }

      // Calculate total leave days
      let totalJoursConge = 0;
      for (const conge of employeConges) {
        const joursConge = await CongesService.calculateJoursConge(conge.dateDebut, conge.dateFin);
        totalJoursConge += joursConge;
      }

      // Calculate deduction (assuming 30 days per month for salary calculation)
      const joursParMois = 30;
      const deduction = (totalJoursConge / joursParMois) * salaireBrut;

      return deduction;
    } catch (error) {
      console.error('Error calculating leave deduction:', error);
      return 0;
    }
  }

  static async calculateAvancesDeduction(entrepriseId: number, employeId: number, _mois: string): Promise<number> {
    try {
      // Get non-reimbursed advances for this employee
      const avances = await AvancesService.getAvancesNonRemboursees(entrepriseId, employeId);

      // Sum all non-reimbursed advances
      const totalAvances = avances.reduce((sum, avance) => sum + Number(avance.montantAccorde || avance.montantDemande), 0);

      return totalAvances;
    } catch (error) {
      console.error('Error calculating advances deduction:', error);
      return 0;
    }
  }

  static async generateBulletinsForPayRun(entrepriseId: number, payRunId: number, mois: string) {
    // Get the pay run
    const payRun = await entreprisePrisma.payRun.findFirst({
      where: { id: payRunId, entrepriseId },
    });

    if (!payRun) {
      throw new Error("Pay run introuvable");
    }

    // Get all active employees
    const employees = await entreprisePrisma.employe.findMany({
      where: {
        entrepriseId,
        statut: "ACTIF"
      },
    });

    const createdBulletins = [];
    const errors = [];

    for (const employee of employees) {
      try {
        // Check if bulletin already exists for this employee and month
        const existing = await entreprisePrisma.bulletinSalaire.findUnique({
          where: {
            employeId_mois: {
              employeId: employee.id,
              mois,
            },
          },
        });

        if (existing) {
          errors.push(`Bulletin déjà existant pour ${employee.prenom} ${employee.nom} en ${mois}`);
          continue;
        }

        // Create bulletin - the createBulletin method will automatically fetch hours for HONORAIRE employees
        const bulletin = await this.createBulletin(entrepriseId, {
          employeId: employee.id,
          payRunId,
          mois,
          salaireBase: Number(employee.salaireBase),
          // heuresTravaillees will be automatically calculated for HONORAIRE employees
        });

        createdBulletins.push(bulletin);
      } catch (error) {
        console.error(`Erreur lors de la création du bulletin pour ${employee.prenom} ${employee.nom}:`, error);
        const errorMessage = error instanceof Error ? error.message : 'Erreur inconnue';
        errors.push(`Erreur pour ${employee.prenom} ${employee.nom}: ${errorMessage}`);
      }
    }

    return {
      createdBulletins,
      errors,
      totalCreated: createdBulletins.length,
      totalErrors: errors.length,
    };
  }
}