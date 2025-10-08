import { Router } from "express";
import { CompanyController } from "./company.controller";
import { authMiddleware } from "../auth/auth.middleware";

const router = Router();

// Create company with admin
router.post("/with-admin", CompanyController.createCompanyWithAdmin);

// Get all companies
router.get("/", CompanyController.getCompanies);

// Get company by ID
router.get("/:id", CompanyController.getCompanyById);

// Get employees by company
router.get("/:id/employes", CompanyController.getEmployeesByCompany);

// Ajouter caissier à une entreprise
router.post("/:id/add-caissier", authMiddleware, CompanyController.addCaissier);

export default router;
