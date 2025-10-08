import { Router } from "express";
import { CompanyController } from "./company.controller";
const router = Router();
// Create company with admin
router.post("/with-admin", CompanyController.createCompanyWithAdmin);
// Get all companies
router.get("/", CompanyController.getCompanies);
// Get company by ID
router.get("/:id", CompanyController.getCompanyById);
// Ajouter caissier à une entreprise
router.post("/:id/add-caissier", CompanyController.addCaissier);
export default router;
//# sourceMappingURL=company.routes.js.map