import type { Request, Response } from "express";
import { EmployerService } from "./employer.service";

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
  // For CAISSIER and regular users, use their entrepriseId
  return user?.entrepriseId || null;
}

export class EmployerController {
  static async create(req: AuthenticatedRequest, res: Response): Promise<Response> {
    try {
      const entrepriseId = getEntrepriseId(req);
      if (!entrepriseId) {
        return res.status(403).json({ error: "Entreprise non spécifiée" });
      }

      const { nom, prenom, typeContrat, salaireBase, heuresParDefaut, poste, dateEmbauche, coordonneesBancaires } = req.body;
      if (!nom || !prenom || !typeContrat || !salaireBase || !poste || !dateEmbauche) {
        return res.status(400).json({ error: "Champs requis manquants" });
      }

      const employe = await EmployerService.createEmploye(entrepriseId, {
        nom,
        prenom,
        typeContrat,
        salaireBase: Number(salaireBase),
        heuresParDefaut: heuresParDefaut ? Number(heuresParDefaut) : undefined,
        poste,
        dateEmbauche,
        coordonneesBancaires: coordonneesBancaires ?? null,
      });

      return res.status(201).json({ message: "Employé créé", employe });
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

      const employes = await EmployerService.listEmployes(entrepriseId);
      return res.json({ employes });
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

      const employeId = Number(req.params.employeId);
      if (!employeId || Number.isNaN(employeId)) {
        return res.status(400).json({ error: "ID invalide" });
      }

      const employe = await EmployerService.updateEmploye(entrepriseId, employeId, req.body);
      return res.json({ message: "Employé modifié", employe });
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }

  static async getDetails(req: AuthenticatedRequest, res: Response): Promise<Response> {
    try {
      const entrepriseId = getEntrepriseId(req);
      if (!entrepriseId) {
        return res.status(403).json({ error: "Entreprise non spécifiée" });
      }

      const employeId = Number(req.params.employeId);
      if (!employeId || Number.isNaN(employeId)) {
        return res.status(400).json({ error: "ID invalide" });
      }

      const employe = await EmployerService.getEmployeeDetails(entrepriseId, employeId);
      return res.json({ employe });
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

      const stats = await EmployerService.getEmployeeStats(entrepriseId);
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

      const employeId = Number(req.params.employeId);
      if (!employeId || Number.isNaN(employeId)) {
        return res.status(400).json({ error: "ID invalide" });
      }

      const employe = await EmployerService.deleteEmploye(entrepriseId, employeId);
      return res.json({ message: "Employé supprimé", employe });
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }
}
