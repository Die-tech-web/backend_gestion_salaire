import { Router } from "express";
import { AvancesController } from "./avances.controller";
import { authMiddleware } from "../auth/auth.middleware";

const router = Router();

// Apply auth middleware to all routes
router.use(authMiddleware);

// Employee routes (can create requests)
router.post("/", AvancesController.createAvance);
router.get("/employe/:employeId", AvancesController.getAvancesEmploye);

// Admin/Cashier routes
router.get("/", AvancesController.listAvances);
router.get("/stats", AvancesController.getAvancesStats);
router.get("/non-remboursees", AvancesController.getAvancesNonRemboursees);
router.get("/:id", AvancesController.getAvance);

// Cashier approval routes
router.put("/:id/approve-caissier", AvancesController.approveAvanceCaissier);
router.put("/:id/reject", AvancesController.rejectAvance);

// Admin approval routes
router.put("/:id/approve-admin", AvancesController.approveAvanceAdmin);
router.put("/:id/rembourser", AvancesController.markAsRembourse);

export default router;