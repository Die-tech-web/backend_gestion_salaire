import { Router } from "express";
import { EmployerController } from "./employer.controller";
import { authMiddleware } from "../auth";

const router = Router();

// Create
router.post("/:id/employes", authMiddleware, EmployerController.create);

// List
router.get("/:id/employes", authMiddleware, EmployerController.list);

// Get details
router.get("/:id/employes/:employeId", authMiddleware, EmployerController.getDetails);

// Update
router.put(
  "/:id/employes/:employeId",
  authMiddleware,
  EmployerController.update
);

// Get stats
router.get("/:id/stats", authMiddleware, EmployerController.getStats);

// Delete
router.delete(
  "/:id/employes/:employeId",
  authMiddleware,
  EmployerController.remove
);

export default router;
