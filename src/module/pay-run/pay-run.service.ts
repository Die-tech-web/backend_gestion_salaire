import { PrismaClient } from "@prisma/client";

const entreprisePrisma = new PrismaClient();

export type CreatePayRunDTO = {
  periode: string; // Format: YYYY-MM
  statut?: "BROUILLON" | "APPROUVE" | "CLOTURE";
};

export type UpdatePayRunDTO = Partial<CreatePayRunDTO>;

export class PayRunService {
  static async createPayRun(entrepriseId: number, data: CreatePayRunDTO) {
    const { periode, statut } = data;

    const payRun = await entreprisePrisma.payRun.create({
      data: {
        entrepriseId,
        periode, // Already in YYYY-MM format
        statut: statut || "BROUILLON",
      },
      include: {
        bulletins: true,
      },
    });

    return payRun;
  }

  static async listPayRuns(entrepriseId: number, page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;
    const [payRuns, total] = await Promise.all([
      entreprisePrisma.payRun.findMany({
        where: { entrepriseId },
        include: {
          bulletins: true,
        },
        orderBy: { periode: "desc" },
        skip,
        take: limit,
      }),
      entreprisePrisma.payRun.count({ where: { entrepriseId } }),
    ]);

    return { payRuns, total, page, limit };
  }

  static async getPayRun(entrepriseId: number, id: number) {
    const payRun = await entreprisePrisma.payRun.findFirst({
      where: { id, entrepriseId },
      include: {
        bulletins: {
          include: {
            employe: true,
            payments: true,
          },
        },
      },
    });

    if (!payRun) {
      throw new Error("PayRun introuvable");
    }

    return payRun;
  }

  static async updatePayRun(entrepriseId: number, id: number, data: UpdatePayRunDTO) {
    const existing = await entreprisePrisma.payRun.findFirst({
      where: { id, entrepriseId },
    });

    if (!existing) {
      throw new Error("PayRun introuvable");
    }

    const payload: any = { ...data };
    // periode is already in YYYY-MM format, no conversion needed

    return await entreprisePrisma.payRun.update({
      where: { id },
      data: payload,
      include: {
        bulletins: true,
      },
    });
  }

  static async deletePayRun(entrepriseId: number, id: number) {
    const existing = await entreprisePrisma.payRun.findFirst({
      where: { id, entrepriseId },
      include: {
        bulletins: true,
      },
    });

    if (!existing) {
      throw new Error("PayRun introuvable");
    }

    if (existing.bulletins.length > 0) {
      throw new Error("Impossible de supprimer un PayRun avec des bulletins associés");
    }

    return await entreprisePrisma.payRun.delete({
      where: { id },
    });
  }

  static async getPayRunStats(entrepriseId: number) {
    const payRuns = await entreprisePrisma.payRun.findMany({
      where: { entrepriseId },
      include: {
        bulletins: {
          include: {
            payments: true,
          },
        },
      },
    });

    const totalPayRuns = payRuns.length;
    const approvedPayRuns = payRuns.filter(pr => pr.statut === "APPROUVE").length;
    const closedPayRuns = payRuns.filter(pr => pr.statut === "CLOTURE").length;

    const totalBulletins = payRuns.reduce((sum, pr) => sum + pr.bulletins.length, 0);
    const totalPayments = payRuns.reduce((sum, pr) =>
      sum + pr.bulletins.reduce((bSum, b) => bSum + b.payments.length, 0), 0);

    return {
      totalPayRuns,
      approvedPayRuns,
      closedPayRuns,
      totalBulletins,
      totalPayments,
    };
  }
}