import { Router } from "express";
import { SuperAdminController } from "./super.controller";
import { authSuperAdminMiddleware } from "../auth";
const router = Router();
// Connexion super admin
// POST /super-admin/login
// (À implémenter dans le controller et service)
// router.post("/login", SuperAdminController.login);
// Créer une entreprise
router.post("/entreprises", authSuperAdminMiddleware, SuperAdminController.createEntreprise);
// Lister les entreprises créées par le super admin
router.get("/entreprises", authSuperAdminMiddleware, SuperAdminController.getEntreprisesBySuperAdmin);
// Lister toutes les entreprises de la base globale
router.get("/entreprises/all", authSuperAdminMiddleware, SuperAdminController.getAllEntreprises);
export default router;
//# sourceMappingURL=super.route.js.map