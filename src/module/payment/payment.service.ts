import { PrismaClient } from "@prisma/client";
import { PrismaClient as GlobalPrismaClient } from "@prisma/client-global";
import { generatePaymentReceiptPDF, generateBulletinPDF } from "../../utils/pdfGenerator";

const entreprisePrisma = new PrismaClient();
const globalPrisma = new GlobalPrismaClient();

export type CreatePaymentDTO = {
  bulletinId: number;
  montant: number;
  modePaiement: "ESPECES" | "VIREMENT" | "ORANGE_MONEY" | "WAVE";
  datePaiement?: string; // ISO string
  numeroRecu?: string;
};

export type UpdatePaymentDTO = Partial<CreatePaymentDTO>;

export class PaymentService {
  static async createPayment(entrepriseId: number, data: CreatePaymentDTO) {
    const { bulletinId, montant, modePaiement, datePaiement, numeroRecu } = data;

    // Verify bulletin belongs to entreprise
    const bulletin = await entreprisePrisma.bulletinSalaire.findFirst({
      where: { id: bulletinId, entrepriseId },
      include: { payments: true },
    });

    if (!bulletin) {
      throw new Error("Bulletin introuvable");
    }

    // Check if bulletin can be paid (must be approved or closed)
    if (bulletin.statut === 'BROUILLON') {
      throw new Error("Impossible de payer un bulletin en brouillon. Le bulletin doit être approuvé ou clôturé.");
    }

    // Check if payment exceeds remaining amount
    const totalPaid = bulletin.payments.reduce((sum, p) => sum + Number(p.montant), 0);
    const remaining = Number(bulletin.salaireNet) - totalPaid;

    if (Number(montant) > remaining) {
      throw new Error(`Montant dépasse le reste à payer: ${remaining}`);
    }

    const payment = await entreprisePrisma.payment.create({
      data: {
        bulletinId,
        montant,
        modePaiement,
        datePaiement: datePaiement ? new Date(datePaiement) : new Date(),
        numeroRecu,
      },
      include: {
        bulletin: {
          include: {
            employe: true,
          },
        },
      },
    });

    // Get company name
    const entreprise = await globalPrisma.entreprise.findUnique({
      where: { id: entrepriseId },
    });

    const companyName = entreprise ? entreprise.name : 'Entreprise XYZ';

    // Generate PDF receipt
    const pdfPath = await generatePaymentReceiptPDF(payment, companyName);
    await entreprisePrisma.payment.update({
      where: { id: payment.id },
      data: { pdfPath },
    });

    // Regenerate bulletin PDF to include the new payment
    const updatedBulletin = await entreprisePrisma.bulletinSalaire.findUnique({
      where: { id: bulletinId },
      include: {
        employe: true,
        payRun: true,
        payments: true,
      },
    });

    if (updatedBulletin) {
      const bulletinPdfPath = await generateBulletinPDF(updatedBulletin, companyName);
      await entreprisePrisma.bulletinSalaire.update({
        where: { id: bulletinId },
        data: { pdfPath: bulletinPdfPath },
      });
    }

    return { ...payment, pdfPath };
  }

  static async listPayments(entrepriseId: number, filters?: { bulletinId?: number; statut?: string; bulletinStatut?: string }, page: number = 1, limit: number = 10) {
    const where: any = {
      bulletin: {
        entrepriseId: entrepriseId
      }
    };

    if (filters?.bulletinId) {
      // Verify bulletin belongs to entreprise
      const bulletin = await entreprisePrisma.bulletinSalaire.findFirst({
        where: { id: filters.bulletinId, entrepriseId },
      });
      if (!bulletin) {
        throw new Error("Bulletin introuvable");
      }
      where.bulletinId = filters.bulletinId;
    }

    if (filters?.statut) where.statut = filters.statut;

    if (filters?.bulletinStatut) {
      where.bulletin.statut = filters.bulletinStatut;
    }

    const skip = (page - 1) * limit;
    const [payments, total] = await Promise.all([
      entreprisePrisma.payment.findMany({
        where,
        include: {
          bulletin: {
            include: {
              employe: true,
            },
          },
        },
        orderBy: { datePaiement: "desc" },
        skip,
        take: limit,
      }),
      entreprisePrisma.payment.count({ where }),
    ]);

    return { payments, total, page, limit };
  }

  static async getPayment(entrepriseId: number, id: number) {
    const payment = await entreprisePrisma.payment.findFirst({
      where: { id },
      include: {
        bulletin: {
          include: {
            employe: true,
          },
        },
      },
    });

    if (!payment || payment.bulletin.entrepriseId !== entrepriseId) {
      throw new Error("Paiement introuvable");
    }

    return payment;
  }

  static async updatePayment(entrepriseId: number, id: number, data: UpdatePaymentDTO) {
    const existing = await entreprisePrisma.payment.findFirst({
      where: { id },
      include: {
        bulletin: true,
      },
    });

    if (!existing || existing.bulletin.entrepriseId !== entrepriseId) {
      throw new Error("Paiement introuvable");
    }

    const payload: any = { ...data };
    if (data.datePaiement) payload.datePaiement = new Date(data.datePaiement);

    const payment = await entreprisePrisma.payment.update({
      where: { id },
      data: payload,
      include: {
        bulletin: {
          include: {
            employe: true,
          },
        },
      },
    });

    // Regenerate PDF if needed
    if (Object.keys(data).some(key => key !== 'pdfPath')) {
      // Get company name
      const entreprise = await globalPrisma.entreprise.findUnique({
        where: { id: entrepriseId },
      });

      const companyName = entreprise ? entreprise.name : 'Entreprise XYZ';

      const pdfPath = await generatePaymentReceiptPDF(payment, companyName);
      await entreprisePrisma.payment.update({
        where: { id },
        data: { pdfPath },
      });
      payment.pdfPath = pdfPath;
    }

    return payment;
  }

  static async deletePayment(entrepriseId: number, id: number) {
    const existing = await entreprisePrisma.payment.findFirst({
      where: { id },
      include: {
        bulletin: true,
      },
    });

    if (!existing || existing.bulletin.entrepriseId !== entrepriseId) {
      throw new Error("Paiement introuvable");
    }

    return await entreprisePrisma.payment.delete({
      where: { id },
    });
  }

  static async getPaymentStats(entrepriseId: number) {
    const payments = await entreprisePrisma.payment.findMany({
      where: {
        bulletin: {
          entrepriseId,
        },
      },
    });

    const totalPayments = payments.length;
    const totalAmount = payments.reduce((sum, p) => sum + Number(p.montant), 0);
    const pendingPayments = payments.filter(p => p.statut === "ATTENTE").length;
    const confirmedPayments = payments.filter(p => p.statut === "CONFIRME").length;

    return {
      totalPayments,
      totalAmount,
      pendingPayments,
      confirmedPayments,
    };
  }
}