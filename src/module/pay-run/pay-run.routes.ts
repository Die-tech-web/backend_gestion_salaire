import { Router } from "express";
import { PayRunController } from "./pay-run.controller";
import { authMiddleware } from "../auth";

const router = Router();

// Create
router.post("/:id/pay-runs", authMiddleware, PayRunController.create);

// List
router.get("/:id/pay-runs", authMiddleware, PayRunController.list);

// Get one
router.get("/:id/pay-runs/:payRunId", authMiddleware, PayRunController.get);

// Update
router.put("/:id/pay-runs/:payRunId", authMiddleware, PayRunController.update);

// Get stats
router.get("/:id/pay-runs/stats", authMiddleware, PayRunController.getStats);

// Delete
router.delete("/:id/pay-runs/:payRunId", authMiddleware, PayRunController.remove);

export default router;