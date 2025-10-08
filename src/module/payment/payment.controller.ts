import type { Request, Response } from "express";
import path from "path";
import { PrismaClient } from "@prisma/client";
import { PaymentService } from "./payment.service";
import { generatePaymentReceiptPDF } from "../../utils/pdfGenerator";

const entreprisePrisma = new PrismaClient();

interface AuthenticatedRequest extends Request {
  user?: { id: number; role: string; entrepriseId?: number | null };
}

// Helper function to get entrepriseId based on user role
function getEntrepriseId(req: AuthenticatedRequest): number | null {
  const { user } = req;
  if (user?.role === 'SUPERADMIN') {
    // Super admin can specify entreprise via URL
    return Number(req.params.id) || null;
  }
  if (user?.role === 'ADMIN' && !user.entrepriseId) {
    // Admin without entrepriseId can specify via URL
    return Number(req.params.id) || null;
  }
  return user?.entrepriseId || null;
}

export class PaymentController {
  static async create(req: AuthenticatedRequest, res: Response): Promise<Response> {
    try {
      const entrepriseId = getEntrepriseId(req);
      if (!entrepriseId) {
        return res.status(403).json({ error: "Entreprise non spécifiée" });
      }

      const { bulletinId, montant, modePaiement, datePaiement, numeroRecu } = req.body;
      if (!bulletinId || montant === undefined || !modePaiement) {
        return res.status(400).json({ error: "Champs requis manquants" });
      }

      const payment = await PaymentService.createPayment(entrepriseId, {
        bulletinId: Number(bulletinId),
        montant: Number(montant),
        modePaiement,
        datePaiement,
        numeroRecu,
      });

      return res.status(201).json({ message: "Paiement créé", payment });
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }

  static async list(req: AuthenticatedRequest, res: Response): Promise<Response> {
    try {
      const entrepriseId = getEntrepriseId(req);
      if (!entrepriseId) {
        return res.status(403).json({ error: "Entreprise non spécifiée" });
      }

      const filters: any = {};
      if (req.query.bulletinId) filters.bulletinId = Number(req.query.bulletinId);
      if (req.query.statut) filters.statut = req.query.statut as string;

      // For CAISSIER role, only show payments for approved bulletins
      if (req.user?.role === 'CAISSIER') {
        filters.bulletinStatut = 'APPROUVE';
      }

      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      const payments = await PaymentService.listPayments(entrepriseId, filters, page, limit);
      return res.json(payments);
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }

  static async get(req: AuthenticatedRequest, res: Response): Promise<Response> {
    try {
      const entrepriseId = getEntrepriseId(req);
      if (!entrepriseId) {
        return res.status(403).json({ error: "Entreprise non spécifiée" });
      }

      const paymentId = Number(req.params.paymentId);
      if (!paymentId || Number.isNaN(paymentId)) {
        return res.status(400).json({ error: "ID invalide" });
      }

      const payment = await PaymentService.getPayment(entrepriseId, paymentId);
      return res.json({ payment });
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }

  static async update(req: AuthenticatedRequest, res: Response): Promise<Response> {
    try {
      const entrepriseId = getEntrepriseId(req);
      if (!entrepriseId) {
        return res.status(403).json({ error: "Entreprise non spécifiée" });
      }

      const paymentId = Number(req.params.paymentId);
      if (!paymentId || Number.isNaN(paymentId)) {
        return res.status(400).json({ error: "ID invalide" });
      }

      const payment = await PaymentService.updatePayment(entrepriseId, paymentId, req.body);
      return res.json({ message: "Paiement modifié", payment });
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }

  static async getStats(req: AuthenticatedRequest, res: Response): Promise<Response> {
    try {
      const entrepriseId = getEntrepriseId(req);
      if (!entrepriseId) {
        return res.status(403).json({ error: "Entreprise non spécifiée" });
      }

      const stats = await PaymentService.getPaymentStats(entrepriseId);
      return res.json({ stats });
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }

  static async remove(req: AuthenticatedRequest, res: Response): Promise<Response> {
    try {
      const entrepriseId = getEntrepriseId(req);
      if (!entrepriseId) {
        return res.status(403).json({ error: "Entreprise non spécifiée" });
      }

      const paymentId = Number(req.params.paymentId);
      if (!paymentId || Number.isNaN(paymentId)) {
        return res.status(400).json({ error: "ID invalide" });
      }

      const payment = await PaymentService.deletePayment(entrepriseId, paymentId);
      return res.json({ message: "Paiement supprimé", payment });
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }

  static async getPDF(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const entrepriseId = getEntrepriseId(req);
      if (!entrepriseId) {
        res.status(403).json({ error: "Entreprise non spécifiée" });
        return;
      }

      const paymentId = Number(req.params.paymentId);
      if (!paymentId || Number.isNaN(paymentId)) {
        res.status(400).json({ error: "ID invalide" });
        return;
      }

      const payment = await PaymentService.getPayment(entrepriseId, paymentId);
      if (!payment.pdfPath) {
        // Generate PDF if not exists
        const pdfPath = await generatePaymentReceiptPDF(payment);
        await entreprisePrisma.payment.update({
          where: { id: payment.id },
          data: { pdfPath },
        });
        payment.pdfPath = pdfPath;
      }

      // Send the PDF file (pdfPath is already a relative path from project root)
      const fullPath = path.join(process.cwd(), payment.pdfPath);
      res.sendFile(fullPath);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }
}