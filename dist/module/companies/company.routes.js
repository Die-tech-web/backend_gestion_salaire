import { Router } from 'express';
import { CompanyController } from './company.controller';
const router = Router();
// Create company
router.post('/', CompanyController.createCompany);
// Create company with admin
router.post('/with-admin', CompanyController.createCompanyWithAdmin);
// Get all companies
router.get('/', CompanyController.getCompanies);
// Get company by ID
router.get('/:id', CompanyController.getCompanyById);
export default router;
//# sourceMappingURL=company.routes.js.map