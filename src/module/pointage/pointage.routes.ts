import { Router } from "express";
import { PointageController } from "./pointage.controller";
import { authMiddleware } from "../auth";

const router = Router();

// Marquer présence
router.post("/:id/pointages/presence", authMiddleware, PointageController.marquerPresence);

// List
router.get("/:id/pointages", authMiddleware, PointageController.list);

// Get one
router.get("/:id/pointages/:pointageId", authMiddleware, PointageController.get);

// Update
router.put("/:id/pointages/:pointageId", authMiddleware, PointageController.update);

// Delete
router.delete("/:id/pointages/:pointageId", authMiddleware, PointageController.remove);

// Get stats
router.get("/:id/pointages/stats", authMiddleware, PointageController.getStats);

// Get pointages for specific employee
router.get("/:id/employes/:employeId/pointages", authMiddleware, PointageController.getEmployePointages);

export default router;