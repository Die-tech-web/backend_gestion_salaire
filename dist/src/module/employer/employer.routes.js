import { Router } from "express";
import { EmployerController } from "./employer.controller";
import { authMiddleware } from "../auth";
const router = Router();
// Create
router.post("/:id/employes", authMiddleware, EmployerController.create);
// List
router.get("/:id/employes", authMiddleware, EmployerController.list);
// Update
router.put("/:id/employes/:employeId", authMiddleware, EmployerController.update);
// Delete
router.delete("/:id/employes/:employeId", authMiddleware, EmployerController.remove);
export default router;
//# sourceMappingURL=employer.routes.js.map