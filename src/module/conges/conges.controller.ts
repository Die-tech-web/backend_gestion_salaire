import { Request, Response } from "express";
import { CongesService } from "./conges.service";

export class CongesController {
  static async createConge(req: Request, res: Response) {
    try {
      const entrepriseId = (req as any).user.entrepriseId;
      console.log("Creating conge for entrepriseId:", entrepriseId);
      console.log("Request body:", req.body);

      const conge = await CongesService.createConge(entrepriseId, req.body);

      res.status(201).json({
        success: true,
        data: conge,
        message: "Demande de congé créée avec succès"
      });
    } catch (error: any) {
      console.error("Error creating conge:", error);
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  static async listConges(req: Request, res: Response) {
    try {
      const entrepriseId = (req as any).user.entrepriseId;
      const { employeId, statut, type, page, limit } = req.query;

      const filters: any = {};
      if (employeId) filters.employeId = Number(employeId);
      if (statut) filters.statut = statut;
      if (type) filters.type = type;

      const result = await CongesService.listConges(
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

  static async getConge(req: Request, res: Response) {
    try {
      const entrepriseId = (req as any).user.entrepriseId;
      const { id } = req.params;

      const conge = await CongesService.getConge(entrepriseId, Number(id));

      res.json({
        success: true,
        data: conge
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  static async approveConge(req: Request, res: Response) {
    try {
      const entrepriseId = (req as any).user.entrepriseId;
      const userId = (req as any).user.id;
      const { id } = req.params;
      const { commentaires } = req.body;

      const conge = await CongesService.approveConge(
        entrepriseId,
        Number(id),
        { commentaires },
        userId
      );

      res.json({
        success: true,
        data: conge,
        message: "Congé approuvé"
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  static async rejectConge(req: Request, res: Response) {
    try {
      const entrepriseId = (req as any).user.entrepriseId;
      const userId = (req as any).user.id;
      const { id } = req.params;
      const { commentaires } = req.body;

      const conge = await CongesService.rejectConge(
        entrepriseId,
        Number(id),
        { commentaires },
        userId
      );

      res.json({
        success: true,
        data: conge,
        message: "Congé rejeté"
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  static async getCongesEmploye(req: Request, res: Response) {
    try {
      const entrepriseId = (req as any).user.entrepriseId;
      const { employeId } = req.params;

      const conges = await CongesService.getCongesEmploye(entrepriseId, Number(employeId));

      res.json({
        success: true,
        data: conges
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  static async getCongesStats(req: Request, res: Response) {
    try {
      const entrepriseId = (req as any).user.entrepriseId;

      const stats = await CongesService.getCongesStats(entrepriseId);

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
}