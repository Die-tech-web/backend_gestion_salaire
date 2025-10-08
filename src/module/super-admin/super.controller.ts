import type { Request, Response } from "express";
import { SuperAdminService } from "./supper.service";

// Définition d'un type Request avec user
interface AuthenticatedRequest extends Request {
  user?: { id: number; [key: string]: any };
}

export class SuperAdminController {
  static async createEntreprise(
    req: AuthenticatedRequest,
    res: Response
  ): Promise<Response> {
    try {
      const superAdminId = req.user?.id;
      if (!superAdminId) return res.status(401).json({ error: "Unauthorized" });
      const data = req.body;

      // Validation des champs requis pour l'admin
      if (!data.adminNom || !data.adminPrenom || !data.adminTelephone) {
        return res.status(400).json({
          error: "adminNom, adminPrenom et adminTelephone sont requis"
        });
      }

      const result = await SuperAdminService.createEntreprise(data);
      return res.status(201).json({
        message: "Entreprise et admin créés avec succès",
        entreprise: result.company,
        admin: result.admin
      });
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }

  static async getEntreprisesBySuperAdmin(
    req: AuthenticatedRequest,
    res: Response
  ): Promise<Response> {
    try {
      const superAdminId = req.user?.id;
      if (!superAdminId) return res.status(401).json({ error: "Unauthorized" });
      const entreprises = await SuperAdminService.getEntreprisesBySuperAdmin(
        superAdminId
      );
      return res.json({ entreprises });
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }

  static async getAllEntreprises(req: Request, res: Response): Promise<Response> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const entreprises = await SuperAdminService.getAllEntreprises(page, limit);
      return res.json(entreprises);
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }

  static async getTotalEmployees(_req: Request, res: Response): Promise<Response> {
    try {
      const totalEmployees = await SuperAdminService.getTotalEmployees();
      return res.json({ totalEmployees });
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }
}
