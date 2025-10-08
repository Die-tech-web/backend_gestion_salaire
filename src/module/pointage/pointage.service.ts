import { PrismaClient } from "@prisma/client";

const entreprisePrisma = new PrismaClient();

export type CreatePointageDTO = {
  employeId: number;
  date?: Date;
  heureArrivee?: Date;
  heureDepart?: Date;
  heuresTravaillees?: number;
  tauxHoraire?: number;
  statut?: 'PRESENT' | 'ABSENT' | 'RETARD' | 'CONGE' | 'MALADIE';
};

export type UpdatePointageDTO = Partial<Omit<CreatePointageDTO, 'employeId'>> & { contratType?: 'JOURNALIER' | 'FIXE' | 'HONORAIRE' };

export class PointageService {
  static async marquerPresence(entrepriseId: number, employeId: number) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Check if pointage already exists for today
    const existing = await entreprisePrisma.pointage.findUnique({
      where: {
        employeId_date: {
          employeId,
          date: today,
        },
      },
    });

    if (existing) {
      throw new Error("Pointage déjà effectué pour aujourd'hui");
    }

    // Fetch employee to get typeContrat
    const employe = await entreprisePrisma.employe.findUnique({
      where: { id: employeId },
      select: { typeContrat: true },
    });

    if (!employe) {
      throw new Error("Employé introuvable");
    }

    const pointage = await entreprisePrisma.pointage.create({
      data: {
        entrepriseId,
        employeId,
        date: today,
        heureArrivee: new Date(),
        statut: "PRESENT",
        contratType: employe.typeContrat,
      } as any,
      include: {
        employe: true,
      },
    });

    return pointage;
  }

  static async listPointages(entrepriseId: number, filters?: { employeId?: number; date?: Date; statut?: string }, page: number = 1, limit: number = 10) {
    const where: any = { entrepriseId };
    if (filters?.employeId) where.employeId = filters.employeId;
    if (filters?.date) where.date = filters.date;
    if (filters?.statut) where.statut = filters.statut;

    const skip = (page - 1) * limit;
    const [pointages, total] = await Promise.all([
      entreprisePrisma.pointage.findMany({
        where,
        include: {
          employe: true,
        },
        orderBy: { date: "desc" },
        skip,
        take: limit,
      }),
      entreprisePrisma.pointage.count({ where }),
    ]);

    return { pointages, total, page, limit };
  }

  static async getPointage(entrepriseId: number, id: number) {
    const pointage = await entreprisePrisma.pointage.findFirst({
      where: { id, entrepriseId },
      include: {
        employe: true,
      },
    });

    if (!pointage) {
      throw new Error("Pointage introuvable");
    }

    return pointage;
  }

  static async updatePointage(entrepriseId: number, id: number, data: UpdatePointageDTO) {
    const existing = await entreprisePrisma.pointage.findFirst({
      where: { id, entrepriseId },
      include: { employe: true },
    });

    if (!existing) {
      throw new Error("Pointage introuvable");
    }

    // Ensure contratType is set if not provided
    const updateData = {
      ...data,
      contratType: data.contratType || existing.employe.typeContrat,
    };

    const pointage = await entreprisePrisma.pointage.update({
      where: { id },
      data: updateData as any,
      include: {
        employe: true,
      },
    });

    return pointage;
  }

  static async deletePointage(entrepriseId: number, id: number) {
    const existing = await entreprisePrisma.pointage.findFirst({
      where: { id, entrepriseId },
    });

    if (!existing) {
      throw new Error("Pointage introuvable");
    }

    return await entreprisePrisma.pointage.delete({
      where: { id },
    });
  }

  static async getPointageStats(entrepriseId: number, dateDebut?: Date, dateFin?: Date) {
    const where: any = { entrepriseId };
    if (dateDebut && dateFin) {
      where.date = {
        gte: dateDebut,
        lte: dateFin,
      };
    }

    const pointages = await entreprisePrisma.pointage.findMany({
      where,
      include: { employe: true },
    });

    const totalPointages = pointages.length;
    const presents = pointages.filter(p => p.statut === "PRESENT").length;
    const absents = pointages.filter(p => p.statut === "ABSENT").length;
    const retards = pointages.filter(p => p.statut === "RETARD").length;

    return {
      totalPointages,
      presents,
      absents,
      retards,
      tauxPresence: totalPointages > 0 ? (presents / totalPointages) * 100 : 0,
    };
  }

  static async getPointagesEmploye(entrepriseId: number, employeId: number, dateDebut?: Date, dateFin?: Date) {
    const where: any = { entrepriseId, employeId };
    if (dateDebut && dateFin) {
      where.date = {
        gte: dateDebut,
        lte: dateFin,
      };
    }

    const pointages = await entreprisePrisma.pointage.findMany({
      where,
      orderBy: { date: "desc" },
    });

    return pointages;
  }

  static async enregistrerHeuresHoraires(entrepriseId: number, employeId: number, date: Date, heuresTravaillees: number, tauxHoraire: number) {
    // Fetch employee to get typeContrat
    const employe = await entreprisePrisma.employe.findUnique({
      where: { id: employeId },
      select: { typeContrat: true },
    });

    if (!employe) {
      throw new Error("Employé introuvable");
    }

    // Check if pointage already exists for this date
    const existing = await entreprisePrisma.pointage.findUnique({
      where: {
        employeId_date: {
          employeId,
          date,
        },
      },
    });

    const montantJour = heuresTravaillees * tauxHoraire;

    if (existing) {
      // Update existing pointage
      const pointage = await entreprisePrisma.pointage.update({
        where: { id: existing.id },
        data: {
          heuresTravaillees,
          tauxHoraire,
          montantJour,
          statut: "PRESENT",
          contratType: employe.typeContrat,
        } as any,
        include: {
          employe: true,
        },
      });
      return pointage;
    } else {
      // Create new pointage
      const pointage = await entreprisePrisma.pointage.create({
        data: {
          entrepriseId,
          employeId,
          date,
          heuresTravaillees,
          tauxHoraire,
          montantJour,
          statut: "PRESENT",
          contratType: employe.typeContrat,
        } as any,
        include: {
          employe: true,
        },
      });
      return pointage;
    }
  }

  static async validerPointagesHoraires(entrepriseId: number, pointageIds: number[]) {
    // Update multiple pointages as validated
    const pointages = await entreprisePrisma.pointage.updateMany({
      where: {
        id: { in: pointageIds },
        entrepriseId,
      },
      data: {
        statut: "PRESENT", // Mark as validated
      },
    });

    return pointages;
  }

  static async getPointagesHorairesPeriode(entrepriseId: number, employeId: number, dateDebut: Date, dateFin: Date) {
    const pointages = await entreprisePrisma.pointage.findMany({
      where: {
        entrepriseId,
        employeId,
        date: {
          gte: dateDebut,
          lte: dateFin,
        },
        heuresTravaillees: { not: null },
      },
      orderBy: { date: "asc" },
    });

    const totalHeures = pointages.reduce((sum, p) => sum + Number(p.heuresTravaillees || 0), 0);
    const totalMontant = pointages.reduce((sum, p) => sum + Number(p.montantJour || 0), 0);

    return {
      pointages,
      totalHeures,
      totalMontant,
      periode: { dateDebut, dateFin },
    };
  }

  static async genererRapportPointageHoraire(entrepriseId: number, employeId: number, mois: string) {
    // Parse month (format: YYYY-MM)
    const [year, month] = mois.split('-').map(Number);
    const dateDebut = new Date(year, month - 1, 1);
    const dateFin = new Date(year, month, 0); // Last day of month

    const rapport = await this.getPointagesHorairesPeriode(entrepriseId, employeId, dateDebut, dateFin);

    // Get employee details
    const employe = await entreprisePrisma.employe.findUnique({
      where: { id: employeId },
    });

    return {
      ...rapport,
      employe,
      mois,
    };
  }
}