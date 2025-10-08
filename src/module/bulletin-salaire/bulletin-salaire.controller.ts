import type { Request, Response } from "express";
import path from "path";
import { PrismaClient } from "@prisma/client";
import { BulletinSalaireService } from "./bulletin-salaire.service";
import { generateBulletinPDF } from "../../utils/pdfGenerator";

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

export class BulletinSalaireController {
  static async create(req: AuthenticatedRequest, res: Response): Promise<Response> {
    try {
      const entrepriseId = getEntrepriseId(req);
      if (!entrepriseId) {
        return res.status(403).json({ error: "Entreprise non spécifiée" });
      }

      const { employeId, payRunId, mois, salaireBase, primes, deductions, heuresTravaillees } = req.body;
      if (!employeId || !mois || salaireBase === undefined) {
        return res.status(400).json({ error: "Champs requis manquants" });
      }

      const bulletin = await BulletinSalaireService.createBulletin(entrepriseId, {
        employeId: Number(employeId),
        payRunId: payRunId ? Number(payRunId) : undefined,
        mois,
        salaireBase: Number(salaireBase),
        primes: primes ? Number(primes) : undefined,
        deductions: deductions ? Number(deductions) : undefined,
        heuresTravaillees: heuresTravaillees ? Number(heuresTravaillees) : undefined,
      });

      return res.status(201).json({ message: "Bulletin créé", bulletin });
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
      if (req.query.employeId) filters.employeId = Number(req.query.employeId);
      if (req.query.mois) filters.mois = req.query.mois as string;

      // Filter by approved status for CAISSIER role
      if (req.user?.role === 'CAISSIER') {
        filters.statut = 'APPROUVE';
      }

      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      const bulletins = await BulletinSalaireService.listBulletins(entrepriseId, filters, page, limit);
      return res.json(bulletins);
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

      const bulletinId = Number(req.params.bulletinId);
      if (!bulletinId || Number.isNaN(bulletinId)) {
        return res.status(400).json({ error: "ID invalide" });
      }

      const bulletin = await BulletinSalaireService.getBulletin(entrepriseId, bulletinId);
      return res.json({ bulletin });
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

      const bulletinId = Number(req.params.bulletinId);
      if (!bulletinId || Number.isNaN(bulletinId)) {
        return res.status(400).json({ error: "ID invalide" });
      }

      const bulletin = await BulletinSalaireService.updateBulletin(entrepriseId, bulletinId, req.body);
      return res.json({ message: "Bulletin modifié", bulletin });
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

      const stats = await BulletinSalaireService.getBulletinStats(entrepriseId);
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

      const bulletinId = Number(req.params.bulletinId);
      if (!bulletinId || Number.isNaN(bulletinId)) {
        return res.status(400).json({ error: "ID invalide" });
      }

      const bulletin = await BulletinSalaireService.deleteBulletin(entrepriseId, bulletinId);
      return res.json({ message: "Bulletin supprimé", bulletin });
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }

  static async approve(req: AuthenticatedRequest, res: Response): Promise<Response> {
    try {
      const entrepriseId = getEntrepriseId(req);
      if (!entrepriseId) {
        return res.status(403).json({ error: "Entreprise non spécifiée" });
      }

      const bulletinId = Number(req.params.bulletinId);
      if (!bulletinId || Number.isNaN(bulletinId)) {
        return res.status(400).json({ error: "ID invalide" });
      }

      const bulletin = await BulletinSalaireService.approveBulletin(entrepriseId, bulletinId);
      return res.json({ message: "Bulletin approuvé", bulletin });
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }

  static async close(req: AuthenticatedRequest, res: Response): Promise<Response> {
    try {
      const entrepriseId = getEntrepriseId(req);
      if (!entrepriseId) {
        return res.status(403).json({ error: "Entreprise non spécifiée" });
      }

      const bulletinId = Number(req.params.bulletinId);
      if (!bulletinId || Number.isNaN(bulletinId)) {
        return res.status(400).json({ error: "ID invalide" });
      }

      const bulletin = await BulletinSalaireService.closeBulletin(entrepriseId, bulletinId);
      return res.json({ message: "Bulletin clôturé", bulletin });
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }

  static async generateForPayRun(req: AuthenticatedRequest, res: Response): Promise<Response> {
    try {
      const entrepriseId = getEntrepriseId(req);
      if (!entrepriseId) {
        return res.status(403).json({ error: "Entreprise non spécifiée" });
      }

      const payRunId = Number(req.params.payRunId);
      if (!payRunId || Number.isNaN(payRunId)) {
        return res.status(400).json({ error: "ID du pay run invalide" });
      }

      const { mois } = req.body;
      if (!mois) {
        return res.status(400).json({ error: "Le mois est requis" });
      }

      const result = await BulletinSalaireService.generateBulletinsForPayRun(entrepriseId, payRunId, mois);
      return res.status(201).json({
        message: `${result.totalCreated} bulletins créés avec succès`,
        result
      });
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

      const bulletinId = Number(req.params.bulletinId);
      if (!bulletinId || Number.isNaN(bulletinId)) {
        res.status(400).json({ error: "ID invalide" });
        return;
      }

      const bulletin = await BulletinSalaireService.getBulletin(entrepriseId, bulletinId);
      if (!bulletin.pdfPath) {
        // Generate PDF if not exists
        const pdfPath = await generateBulletinPDF(bulletin);
        await entreprisePrisma.bulletinSalaire.update({
          where: { id: bulletin.id },
          data: { pdfPath },
        });
        bulletin.pdfPath = pdfPath;
      }

      // Send the PDF file (pdfPath is already a relative path from project root)
      const fullPath = path.join(process.cwd(), bulletin.pdfPath);
      res.sendFile(fullPath);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }
}