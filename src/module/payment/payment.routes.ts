import { Router } from "express";
import { PaymentController } from "./payment.controller";
import { authMiddleware } from "../auth";

const router = Router();

// Create
router.post("/:id/payments", authMiddleware, PaymentController.create);

// List
router.get("/:id/payments", authMiddleware, PaymentController.list);

// Get one
router.get("/:id/payments/:paymentId", authMiddleware, PaymentController.get);

// Update
router.put("/:id/payments/:paymentId", authMiddleware, PaymentController.update);

// Get stats
router.get("/:id/payments/stats", authMiddleware, PaymentController.getStats);

// Delete
router.delete("/:id/payments/:paymentId", authMiddleware, PaymentController.remove);

// Get PDF
router.get("/:id/payments/:paymentId/pdf", authMiddleware, PaymentController.getPDF);

export default router;