import type { Request, Response } from "express";
import { PointageService } from "./pointage.service";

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

export class PointageController {
  static async marquerPresence(req: AuthenticatedRequest, res: Response): Promise<Response> {
    try {
      const entrepriseId = getEntrepriseId(req);
      if (!entrepriseId) {
        return res.status(403).json({ error: "Entreprise non spécifiée" });
      }

      const { employeId } = req.body;
      if (!employeId) {
        return res.status(400).json({ error: "ID employé requis" });
      }

      const pointage = await PointageService.marquerPresence(entrepriseId, Number(employeId));
      return res.status(201).json({ message: "Présence marquée", pointage });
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
      if (req.query.date) filters.date = new Date(req.query.date as string);
      if (req.query.statut) filters.statut = req.query.statut as string;

      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      const pointages = await PointageService.listPointages(entrepriseId, filters, page, limit);
      return res.json(pointages);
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

      const pointageId = Number(req.params.pointageId);
      if (!pointageId || Number.isNaN(pointageId)) {
        return res.status(400).json({ error: "ID invalide" });
      }

      const pointage = await PointageService.getPointage(entrepriseId, pointageId);
      return res.json({ pointage });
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

      const pointageId = Number(req.params.pointageId);
      if (!pointageId || Number.isNaN(pointageId)) {
        return res.status(400).json({ error: "ID invalide" });
      }

      const pointage = await PointageService.updatePointage(entrepriseId, pointageId, req.body);
      return res.json({ message: "Pointage modifié", pointage });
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

      const pointageId = Number(req.params.pointageId);
      if (!pointageId || Number.isNaN(pointageId)) {
        return res.status(400).json({ error: "ID invalide" });
      }

      const pointage = await PointageService.deletePointage(entrepriseId, pointageId);
      return res.json({ message: "Pointage supprimé", pointage });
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

      const dateDebut = req.query.dateDebut ? new Date(req.query.dateDebut as string) : undefined;
      const dateFin = req.query.dateFin ? new Date(req.query.dateFin as string) : undefined;

      const stats = await PointageService.getPointageStats(entrepriseId, dateDebut, dateFin);
      return res.json({ stats });
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }

  static async getEmployePointages(req: AuthenticatedRequest, res: Response): Promise<Response> {
    try {
      const entrepriseId = getEntrepriseId(req);
      if (!entrepriseId) {
        return res.status(403).json({ error: "Entreprise non spécifiée" });
      }

      const employeId = Number(req.params.employeId);
      if (!employeId || Number.isNaN(employeId)) {
        return res.status(400).json({ error: "ID employé invalide" });
      }

      const dateDebut = req.query.dateDebut ? new Date(req.query.dateDebut as string) : undefined;
      const dateFin = req.query.dateFin ? new Date(req.query.dateFin as string) : undefined;

      const pointages = await PointageService.getPointagesEmploye(entrepriseId, employeId, dateDebut, dateFin);
      return res.json({ pointages });
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }
}