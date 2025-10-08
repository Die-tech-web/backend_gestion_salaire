import type { Request, Response } from "express";
import { PaginationService } from "./pagination.service";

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

export class PaginationController {
  static async paginateEmployes(req: AuthenticatedRequest, res: Response): Promise<Response> {
    try {
      const entrepriseId = getEntrepriseId(req);
      if (!entrepriseId) {
        return res.status(403).json({ error: "Entreprise non spécifiée" });
      }

      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      const result = await PaginationService.paginateEmployes(entrepriseId, page, limit);
      return res.json({
        employes: result.data,
        total: result.total,
        page: result.page,
        limit: result.limit,
      });
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }

  static async paginateBulletins(req: AuthenticatedRequest, res: Response): Promise<Response> {
    try {
      const entrepriseId = getEntrepriseId(req);
      if (!entrepriseId) {
        return res.status(403).json({ error: "Entreprise non spécifiée" });
      }

      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      const filters: any = {};
      if (req.query.employeId) filters.employeId = parseInt(req.query.employeId as string);
      if (req.query.mois) filters.mois = req.query.mois;

      const result = await PaginationService.paginateBulletins(entrepriseId, page, limit, filters);
      return res.json({
        bulletins: result.data,
        total: result.total,
        page: result.page,
        limit: result.limit,
      });
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }

  static async paginatePayments(req: AuthenticatedRequest, res: Response): Promise<Response> {
    try {
      const entrepriseId = getEntrepriseId(req);
      if (!entrepriseId) {
        return res.status(403).json({ error: "Entreprise non spécifiée" });
      }

      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      const result = await PaginationService.paginatePayments(entrepriseId, page, limit);
      return res.json({
        payments: result.data,
        total: result.total,
        page: result.page,
        limit: result.limit,
      });
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }

  static async paginatePayRuns(req: AuthenticatedRequest, res: Response): Promise<Response> {
    try {
      const entrepriseId = getEntrepriseId(req);
      if (!entrepriseId) {
        return res.status(403).json({ error: "Entreprise non spécifiée" });
      }

      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      const result = await PaginationService.paginatePayRuns(entrepriseId, page, limit);
      return res.json({
        payRuns: result.data,
        total: result.total,
        page: result.page,
        limit: result.limit,
      });
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }

  static async paginatePointages(req: AuthenticatedRequest, res: Response): Promise<Response> {
    try {
      const entrepriseId = getEntrepriseId(req);
      if (!entrepriseId) {
        return res.status(403).json({ error: "Entreprise non spécifiée" });
      }

      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      const filters: any = {};
      if (req.query.employeId) filters.employeId = parseInt(req.query.employeId as string);
      if (req.query.date) filters.date = new Date(req.query.date as string);
      if (req.query.statut) filters.statut = req.query.statut;

      const result = await PaginationService.paginatePointages(entrepriseId, page, limit, filters);
      return res.json({
        pointages: result.data,
        total: result.total,
        page: result.page,
        limit: result.limit,
      });
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }
}