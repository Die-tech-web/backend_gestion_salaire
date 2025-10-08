import { Router } from "express";
import { PaginationController } from "./pagination.controller";
import { authMiddleware } from "../auth/auth.middleware";

const router = Router();

// Apply auth middleware to all routes
router.use(authMiddleware);

// Pagination routes
router.get("/:id/employes", PaginationController.paginateEmployes);
router.get("/:id/bulletins", PaginationController.paginateBulletins);
router.get("/:id/payments", PaginationController.paginatePayments);
router.get("/:id/pay-runs", PaginationController.paginatePayRuns);
router.get("/:id/pointages", PaginationController.paginatePointages);

export default router;