import { PrismaClient } from "@prisma/client";

const entreprisePrisma = new PrismaClient();

export type CreateCongeDTO = {
  employeId: number;
  type: "ANNUEL" | "MALADIE" | "MATERNITE" | "AUTRE";
  dateDebut: Date;
  dateFin: Date;
  motif?: string;
};

export type UpdateCongeDTO = Partial<CreateCongeDTO & {
  statut?: string;
  commentaires?: string;
}>;

export class CongesService {
  static async createConge(entrepriseId: number, data: CreateCongeDTO) {
    console.log("Service createConge called with entrepriseId:", entrepriseId, "data:", data);
    const { employeId, type, dateDebut, dateFin, motif } = data;

    // Convert dates to Date objects if they are strings
    const parsedDateDebut = typeof dateDebut === 'string' ? new Date(dateDebut) : dateDebut;
    const parsedDateFin = typeof dateFin === 'string' ? new Date(dateFin) : dateFin;

    console.log("Parsed data - employeId:", employeId, "type:", type, "dateDebut:", parsedDateDebut, "dateFin:", parsedDateFin);

    // Verify employee belongs to entreprise
    const employe = await entreprisePrisma.employe.findFirst({
      where: { id: employeId, entrepriseId },
    });

    console.log("Employee found:", employe);

    if (!employe) {
      console.log("Employee not found for id:", employeId, "entrepriseId:", entrepriseId);
      throw new Error("Employé introuvable");
    }

    // Check for overlapping leave requests
    const overlapping = await entreprisePrisma.conge.findFirst({
      where: {
        employeId,
        entrepriseId,
        statut: { in: ['DEMANDE', 'APPROUVE'] },
        OR: [
          {
            AND: [
              { dateDebut: { lte: parsedDateDebut } },
              { dateFin: { gte: parsedDateDebut } }
            ]
          },
          {
            AND: [
              { dateDebut: { lte: parsedDateFin } },
              { dateFin: { gte: parsedDateFin } }
            ]
          },
          {
            AND: [
              { dateDebut: { gte: parsedDateDebut } },
              { dateFin: { lte: parsedDateFin } }
            ]
          }
        ]
      }
    });

    console.log("Overlapping check result:", overlapping);

    if (overlapping) {
      throw new Error("Il y a déjà une demande de congé pour cette période");
    }

    const conge = await entreprisePrisma.conge.create({
      data: {
        entrepriseId,
        employeId,
        type,
        dateDebut: parsedDateDebut,
        dateFin: parsedDateFin,
        motif,
      },
      include: {
        employe: true,
      },
    });

    return conge;
  }

  static async listConges(entrepriseId: number, filters?: { employeId?: number; statut?: string; type?: string }, page: number = 1, limit: number = 10) {
    const where: any = { entrepriseId };
    if (filters?.employeId) where.employeId = filters.employeId;
    if (filters?.statut) where.statut = filters.statut;
    if (filters?.type) where.type = filters.type;

    const skip = (page - 1) * limit;
    const [conges, total] = await Promise.all([
      entreprisePrisma.conge.findMany({
        where,
        include: {
          employe: true,
        },
        orderBy: { dateDemande: "desc" },
        skip,
        take: limit,
      }),
      entreprisePrisma.conge.count({ where }),
    ]);

    return { conges, total, page, limit };
  }

  static async getConge(entrepriseId: number, id: number) {
    const conge = await entreprisePrisma.conge.findFirst({
      where: { id, entrepriseId },
      include: {
        employe: true,
      },
    });

    if (!conge) {
      throw new Error("Congé introuvable");
    }

    return conge;
  }

  static async approveConge(entrepriseId: number, id: number, data: { commentaires?: string }, userId: string) {
    const existing = await entreprisePrisma.conge.findFirst({
      where: { id, entrepriseId },
    });

    if (!existing) {
      throw new Error("Congé introuvable");
    }

    if (existing.statut !== 'DEMANDE') {
      throw new Error("Cette demande de congé ne peut plus être approuvée");
    }

    const conge = await entreprisePrisma.conge.update({
      where: { id },
      data: {
        statut: 'APPROUVE',
        commentaires: data.commentaires,
        approuvePar: userId,
      },
      include: {
        employe: true,
      },
    });

    return conge;
  }

  static async rejectConge(entrepriseId: number, id: number, data: { commentaires?: string }, userId: string) {
    const existing = await entreprisePrisma.conge.findFirst({
      where: { id, entrepriseId },
    });

    if (!existing) {
      throw new Error("Congé introuvable");
    }

    if (existing.statut !== 'DEMANDE') {
      throw new Error("Cette demande de congé ne peut plus être rejetée");
    }

    const conge = await entreprisePrisma.conge.update({
      where: { id },
      data: {
        statut: 'REJETE',
        commentaires: data.commentaires,
        approuvePar: userId,
      },
      include: {
        employe: true,
      },
    });

    return conge;
  }

  static async getCongesEmploye(entrepriseId: number, employeId: number) {
    const conges = await entreprisePrisma.conge.findMany({
      where: { entrepriseId, employeId },
      orderBy: { dateDemande: "desc" },
    });

    return conges;
  }

  static async getCongesStats(entrepriseId: number) {
    const conges = await entreprisePrisma.conge.findMany({
      where: { entrepriseId },
    });

    const totalConges = conges.length;
    const congesEnAttente = conges.filter(c => c.statut === "DEMANDE").length;
    const congesApprouves = conges.filter(c => c.statut === "APPROUVE").length;
    const congesRejetes = conges.filter(c => c.statut === "REJETE").length;

    return {
      totalConges,
      congesEnAttente,
      congesApprouves,
      congesRejetes,
    };
  }

  static async getCongesPeriode(entrepriseId: number, dateDebut: Date, dateFin: Date) {
    const conges = await entreprisePrisma.conge.findMany({
      where: {
        entrepriseId,
        statut: 'APPROUVE',
        OR: [
          {
            AND: [
              { dateDebut: { lte: dateDebut } },
              { dateFin: { gte: dateDebut } }
            ]
          },
          {
            AND: [
              { dateDebut: { lte: dateFin } },
              { dateFin: { gte: dateFin } }
            ]
          },
          {
            AND: [
              { dateDebut: { gte: dateDebut } },
              { dateFin: { lte: dateFin } }
            ]
          }
        ]
      },
      include: {
        employe: true,
      },
    });

    return conges;
  }

  static async calculateJoursConge(dateDebut: Date, dateFin: Date): Promise<number> {
    const diffTime = Math.abs(dateFin.getTime() - dateDebut.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // +1 pour inclure le jour de fin

    // Compter les jours ouvrés (lundi à vendredi)
    let joursOuvres = 0;
    for (let i = 0; i < diffDays; i++) {
      const date = new Date(dateDebut);
      date.setDate(date.getDate() + i);
      const dayOfWeek = date.getDay();
      if (dayOfWeek !== 0 && dayOfWeek !== 6) { // 0 = dimanche, 6 = samedi
        joursOuvres++;
      }
    }

    return joursOuvres;
  }
}