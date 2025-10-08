import { Router } from "express";
import { BulletinSalaireController } from "./bulletin-salaire.controller";
import { authMiddleware } from "../auth";

const router = Router();

// Create
router.post("/:id/bulletins", authMiddleware, BulletinSalaireController.create);

// List
router.get("/:id/bulletins", authMiddleware, BulletinSalaireController.list);

// Get one
router.get("/:id/bulletins/:bulletinId", authMiddleware, BulletinSalaireController.get);

// Update
router.put("/:id/bulletins/:bulletinId", authMiddleware, BulletinSalaireController.update);

// Get stats
router.get("/:id/bulletins/stats", authMiddleware, BulletinSalaireController.getStats);

// Delete
router.delete("/:id/bulletins/:bulletinId", authMiddleware, BulletinSalaireController.remove);

// Approve
router.post("/:id/bulletins/:bulletinId/approve", authMiddleware, BulletinSalaireController.approve);

// Close
router.post("/:id/bulletins/:bulletinId/close", authMiddleware, BulletinSalaireController.close);

// Generate bulletins for pay run
router.post("/:id/pay-runs/:payRunId/generate-bulletins", authMiddleware, BulletinSalaireController.generateForPayRun);

// Get PDF
router.get("/:id/bulletins/:bulletinId/pdf", authMiddleware, BulletinSalaireController.getPDF);

export default router;