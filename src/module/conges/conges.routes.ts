import { Router } from "express";
import { CongesController } from "./conges.controller";
import { authMiddleware } from "../auth/auth.middleware";

const router = Router();

// Apply auth middleware to all routes
router.use(authMiddleware);

// Employee routes (can create requests)
router.post("/", CongesController.createConge);
router.get("/employe/:employeId", CongesController.getCongesEmploye);

// Admin routes
router.get("/", CongesController.listConges);
router.get("/stats", CongesController.getCongesStats);
router.get("/:id", CongesController.getConge);

// Approval routes
router.put("/:id/approve", CongesController.approveConge);
router.put("/:id/reject", CongesController.rejectConge);

export default router;