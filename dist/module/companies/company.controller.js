import { CompanyService } from './company.service';
export class CompanyController {
    static async createCompany(req, res) {
        try {
            const { name, logo, adresse, devise, periodeType, dbSecretId } = req.body;
            // Basic validation
            if (!name || !adresse || !dbSecretId) {
                return res.status(400).json({ error: 'Name, adresse, and dbSecretId are required' });
            }
            if (periodeType && !['MENSUELLE', 'HEBDOMADAIRE', 'JOURNALIERE'].includes(periodeType)) {
                return res.status(400).json({ error: 'Invalid periodeType' });
            }
            const data = { name, logo, adresse, devise, periodeType, dbSecretId };
            const company = await CompanyService.createCompany(data);
            res.status(201).json({ message: 'Company created successfully', company });
        }
        catch (error) {
            res.status(400).json({ error: error.message });
        }
    }
    static async createCompanyWithAdmin(req, res) {
        try {
            const { name, logo, adresse, devise, periodeType, dbSecretId, adminNom, adminPrenom, adminEmail, adminPassword, adminTelephone } = req.body;
            // Basic validation
            if (!name || !adresse || !dbSecretId || !adminNom || !adminPrenom || !adminEmail || !adminPassword) {
                return res.status(400).json({ error: 'Name, adresse, dbSecretId, adminNom, adminPrenom, adminEmail, and adminPassword are required' });
            }
            if (periodeType && !['MENSUELLE', 'HEBDOMADAIRE', 'JOURNALIERE'].includes(periodeType)) {
                return res.status(400).json({ error: 'Invalid periodeType' });
            }
            const data = { name, logo, adresse, devise, periodeType, dbSecretId, adminNom, adminPrenom, adminEmail, adminPassword, adminTelephone };
            const result = await CompanyService.createCompanyWithAdmin(data);
            res.status(201).json({
                message: 'Company and admin created successfully',
                company: result.company,
                user: { id: result.user.id, email: result.user.email, role: result.user.role }
            });
        }
        catch (error) {
            res.status(400).json({ error: error.message });
        }
    }
    static async getCompanies(req, res) {
        try {
            const companies = await CompanyService.getCompanies();
            res.json({ companies });
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
    static async getCompanyById(req, res) {
        try {
            const idParam = req.params.id;
            if (!idParam) {
                return res.status(400).json({ error: 'Company ID is required' });
            }
            const id = parseInt(idParam);
            if (isNaN(id)) {
                return res.status(400).json({ error: 'Invalid company ID' });
            }
            const company = await CompanyService.getCompanyById(id);
            if (!company) {
                return res.status(404).json({ error: 'Company not found' });
            }
            res.json({ company });
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
}
//# sourceMappingURL=company.controller.js.map