import { Request, Response } from "express";
import { AvancesService } from "./avances.service";

export class AvancesController {
  static async createAvance(req: Request, res: Response) {
    try {
      const entrepriseId = (req as any).user.entrepriseId;

      const avance = await AvancesService.createAvance(entrepriseId, req.body);

      res.status(201).json({
        success: true,
        data: avance,
        message: "Demande d'avance créée avec succès"
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  static async listAvances(req: Request, res: Response) {
    try {
      const entrepriseId = (req as any).user.entrepriseId;
      const { employeId, statut, type, page, limit } = req.query;

      const filters: any = {};
      if (employeId) filters.employeId = Number(employeId);
      if (statut) filters.statut = statut;
      if (type) filters.type = type;

      const result = await AvancesService.listAvances(
        entrepriseId,
        filters,
        Number(page) || 1,
        Number(limit) || 10
      );

      res.json({
        success: true,
        data: result
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  static async getAvance(req: Request, res: Response) {
    try {
      const entrepriseId = (req as any).user.entrepriseId;
      const { id } = req.params;

      const avance = await AvancesService.getAvance(entrepriseId, Number(id));

      res.json({
        success: true,
        data: avance
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  static async approveAvanceCaissier(req: Request, res: Response) {
    try {
      const entrepriseId = (req as any).user.entrepriseId;
      const userId = (req as any).user.id;
      const { id } = req.params;
      const { montantAccorde, commentaires } = req.body;

      const avance = await AvancesService.approveAvanceCaissier(
        entrepriseId,
        Number(id),
        { montantAccorde, commentaires },
        userId
      );

      res.json({
        success: true,
        data: avance,
        message: "Avance approuvée par le caissier"
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  static async approveAvanceAdmin(req: Request, res: Response) {
    try {
      const entrepriseId = (req as any).user.entrepriseId;
      const userId = (req as any).user.id;
      const { id } = req.params;
      const { commentaires } = req.body;

      const avance = await AvancesService.approveAvanceAdmin(
        entrepriseId,
        Number(id),
        { commentaires },
        userId
      );

      res.json({
        success: true,
        data: avance,
        message: "Avance approuvée par l'administrateur"
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  static async rejectAvance(req: Request, res: Response) {
    try {
      const entrepriseId = (req as any).user.entrepriseId;
      const userId = (req as any).user.id;
      const { id } = req.params;
      const { commentaires } = req.body;

      const avance = await AvancesService.rejectAvance(
        entrepriseId,
        Number(id),
        { commentaires },
        userId
      );

      res.json({
        success: true,
        data: avance,
        message: "Avance rejetée"
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  static async markAsRembourse(req: Request, res: Response) {
    try {
      const entrepriseId = (req as any).user.entrepriseId;
      const { id } = req.params;

      const avance = await AvancesService.markAsRembourse(entrepriseId, Number(id));

      res.json({
        success: true,
        data: avance,
        message: "Avance marquée comme remboursée"
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  static async getAvancesEmploye(req: Request, res: Response) {
    try {
      const entrepriseId = (req as any).user.entrepriseId;
      const { employeId } = req.params;

      const avances = await AvancesService.getAvancesEmploye(entrepriseId, Number(employeId));

      res.json({
        success: true,
        data: avances
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  static async getAvancesStats(req: Request, res: Response) {
    try {
      const entrepriseId = (req as any).user.entrepriseId;

      const stats = await AvancesService.getAvancesStats(entrepriseId);

      res.json({
        success: true,
        data: stats
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  static async getAvancesNonRemboursees(req: Request, res: Response) {
    try {
      const entrepriseId = (req as any).user.entrepriseId;
      const { employeId } = req.query;

      const avances = await AvancesService.getAvancesNonRemboursees(
        entrepriseId,
        employeId ? Number(employeId) : undefined
      );

      res.json({
        success: true,
        data: avances
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }
}