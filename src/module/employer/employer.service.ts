import { PrismaClient } from "@prisma/client";

const entreprisePrisma = new PrismaClient();

export type CreateEmployeDTO = {
  nom: string;
  prenom: string;
  typeContrat: "JOURNALIER" | "FIXE" | "HONORAIRE";
  salaireBase: number;
  heuresParDefaut?: number; // Obligatoire pour HONORAIRE
  poste: string;
  dateEmbauche: string; // ISO string
  coordonneesBancaires?: Record<string, any> | null;
};

export type UpdateEmployeDTO = Partial<CreateEmployeDTO> & {
  statut?: "ACTIF" | "INACTIF";
  actif?: boolean;
  dateDesactivation?: string | null; // ISO string
  heuresParDefaut?: number;
};

export class EmployerService {
  static async createEmploye(entrepriseId: number, data: CreateEmployeDTO) {
    const {
      nom,
      prenom,
      typeContrat,
      salaireBase,
      heuresParDefaut,
      poste,
      dateEmbauche,
      coordonneesBancaires,
    } = data;

    // Validation: heuresParDefaut obligatoire pour HONORAIRE
    if (typeContrat === 'HONORAIRE' && (!heuresParDefaut || heuresParDefaut <= 0)) {
      throw new Error("Le nombre d'heures par défaut est obligatoire pour les contrats honoraires");
    }

    const employe = await entreprisePrisma.employe.create({
      data: {
        entrepriseId,
        nom,
        prenom,
        typeContrat,
        salaireBase,
        heuresParDefaut: heuresParDefaut ? heuresParDefaut : null,
        poste,
        dateEmbauche: new Date(dateEmbauche),
        coordonneesBancaires: coordonneesBancaires ?? undefined,
      } as any,
    });

    return employe;
  }

  static async listEmployes(entrepriseId: number) {
    return await entreprisePrisma.employe.findMany({
      where: { entrepriseId },
      orderBy: { id: "asc" },
    });
  }

  static async updateEmploye(
    entrepriseId: number,
    id: number,
    data: UpdateEmployeDTO
  ) {
    // Verify ownership
    const existing = await entreprisePrisma.employe.findFirst({
      where: { id, entrepriseId },
    });
    if (!existing) {
      throw new Error("Employé introuvable");
    }

    const payload: any = { ...data };
    if (data.dateEmbauche) payload.dateEmbauche = new Date(data.dateEmbauche);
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

  static async getEmployeeStats(entrepriseId: number) {
    const employees = await entreprisePrisma.employe.findMany({
      where: { entrepriseId },
    });

    const totalEmployees = employees.length;
    const activeEmployees = employees.filter(emp => emp.statut === "ACTIF").length;
    const inactiveEmployees = employees.filter(emp => emp.statut === "INACTIF").length;

    // Calculate total payroll based on all bulletins for active employees
    const bulletins = await entreprisePrisma.bulletinSalaire.findMany({
      where: {
        entrepriseId,
        employe: { statut: "ACTIF" },
      },
    });

    let totalPayroll = bulletins.reduce((sum, bulletin) => sum + Number(bulletin.salaireNet), 0);

    // If no bulletins exist, calculate based on active employees' base salaries
    if (totalPayroll === 0 && activeEmployees > 0) {
      const activeEmployeesData = employees.filter(emp => emp.statut === "ACTIF");
      totalPayroll = activeEmployeesData.reduce((sum, emp) => sum + Number(emp.salaireBase), 0);
    }

    return {
      totalEmployees,
      activeEmployees,
      inactiveEmployees,
      totalPayroll,
    };
  }

  static async getEmployeeDetails(entrepriseId: number, id: number) {
    const employe = await entreprisePrisma.employe.findFirst({
      where: { id, entrepriseId },
      include: {
        bulletins: {
          include: {
            payRun: true,
            payments: true,
          },
          orderBy: { dateGeneration: "desc" },
        },
      },
    });

    if (!employe) {
      throw new Error("Employé introuvable");
    }

    // Calculate additional stats
    const totalBulletins = employe.bulletins.length;
    const totalSalaireNet = employe.bulletins.reduce((sum, b) => sum + Number(b.salaireNet), 0);
    const totalPaid = employe.bulletins.reduce((sum, b) =>
      sum + b.payments.reduce((pSum, p) => pSum + Number(p.montant), 0), 0);
    const remainingToPay = totalSalaireNet - totalPaid;

    return {
      ...employe,
      stats: {
        totalBulletins,
        totalSalaireNet,
        totalPaid,
        remainingToPay,
      },
    };
  }

  static async deleteEmploye(entrepriseId: number, id: number) {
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
