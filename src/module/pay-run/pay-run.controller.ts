import type { Request, Response } from "express";
import { PayRunService } from "./pay-run.service";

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

export class PayRunController {
  static async create(req: AuthenticatedRequest, res: Response): Promise<Response> {
    try {
      const entrepriseId = getEntrepriseId(req);
      if (!entrepriseId) {
        return res.status(403).json({ error: "Entreprise non spécifiée" });
      }

      const { periode, statut } = req.body;
      if (!periode) {
        return res.status(400).json({ error: "Champ période requis" });
      }

      const payRun = await PayRunService.createPayRun(entrepriseId, {
        periode,
        statut,
      });

      return res.status(201).json({ message: "PayRun créé", payRun });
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

      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      const payRuns = await PayRunService.listPayRuns(entrepriseId, page, limit);
      return res.json(payRuns);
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

      const payRunId = Number(req.params.payRunId);
      if (!payRunId || Number.isNaN(payRunId)) {
        return res.status(400).json({ error: "ID invalide" });
      }

      const payRun = await PayRunService.getPayRun(entrepriseId, payRunId);
      return res.json({ payRun });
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

      const payRunId = Number(req.params.payRunId);
      if (!payRunId || Number.isNaN(payRunId)) {
        return res.status(400).json({ error: "ID invalide" });
      }

      const payRun = await PayRunService.updatePayRun(entrepriseId, payRunId, req.body);
      return res.json({ message: "PayRun modifié", payRun });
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

      const stats = await PayRunService.getPayRunStats(entrepriseId);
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

      const payRunId = Number(req.params.payRunId);
      if (!payRunId || Number.isNaN(payRunId)) {
        return res.status(400).json({ error: "ID invalide" });
      }

      const payRun = await PayRunService.deletePayRun(entrepriseId, payRunId);
      return res.json({ message: "PayRun supprimé", payRun });
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }
}