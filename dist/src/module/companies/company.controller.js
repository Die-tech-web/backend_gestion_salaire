import { CompanyService } from "./company.service";
export class CompanyController {
    static async createCompany(req, res) {
        try {
            const { name, logo, adresse, devise, periodeType, dbSecretId } = req.body;
            // Basic validation
            if (!name || !adresse || !dbSecretId) {
                return res
                    .status(400)
                    .json({ error: "Name, adresse, and dbSecretId are required" });
            }
            if (periodeType &&
                !["MENSUELLE", "HEBDOMADAIRE", "JOURNALIERE"].includes(periodeType)) {
                return res.status(400).json({ error: "Invalid periodeType" });
            }
            const data = {
                name,
                logo,
                adresse,
                devise,
                periodeType,
                dbSecretId,
            };
            const company = await CompanyService.createCompany(data);
            return res
                .status(201)
                .json({ message: "Company created successfully", company });
        }
        catch (error) {
            return res.status(400).json({ error: error.message });
        }
    }
    static async createCompanyWithAdmin(req, res) {
        try {
            const { name, logo, adresse, devise, periodeType, dbSecretId, adminNom, adminPrenom, adminTelephone, } = req.body;
            // Validation
            if (!name ||
                !adresse ||
                !dbSecretId ||
                !adminNom ||
                !adminPrenom ||
                !adminTelephone) {
                return res.status(400).json({
                    error: "Tous les champs sont requis pour créer une entreprise avec admin.",
                });
            }
            // Créer l'entreprise et l'admin
            const { company, user, generatedPassword } = await CompanyService.createCompanyWithAdmin({
                name,
                logo,
                adresse,
                devise,
                periodeType,
                dbSecretId,
                adminNom,
                adminPrenom,
                adminTelephone,
            });
            return res.status(201).json({
                message: "Company and admin created successfully",
                company,
                admin: {
                    id: user.id,
                    email: user.email,
                    role: user.role,
                    generatedPassword,
                },
            });
        }
        catch (error) {
            return res.status(400).json({ error: error.message });
        }
    }
    static async getCompanies(_req, res) {
        try {
            const companies = await CompanyService.getCompanies();
            return res.json({ companies });
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
    static async getCompanyById(req, res) {
        try {
            const idParam = req.params.id;
            if (!idParam) {
                return res.status(400).json({ error: "Company ID is required" });
            }
            const id = parseInt(idParam);
            if (isNaN(id)) {
                return res.status(400).json({ error: "Invalid company ID" });
            }
            const company = await CompanyService.getCompanyById(id);
            if (!company) {
                return res.status(404).json({ error: "Company not found" });
            }
            return res.json({ company });
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
    static async addCaissier(req, res) {
        try {
            const companyId = Number(req.params.id);
            const { caissierNom, caissierPrenom, caissierTelephone } = req.body;
            if (!caissierNom || !caissierPrenom || !caissierTelephone) {
                return res
                    .status(400)
                    .json({ error: "Nom, prénom et téléphone du caissier requis" });
            }
            const result = await CompanyService.addCaissierToCompany(companyId, {
                caissierNom,
                caissierPrenom,
                caissierTelephone,
            });
            return res.status(201).json({
                message: "Caissier créé avec succès",
                caissier: result.caissier,
                credentials: result.credentials,
            });
        }
        catch (error) {
            return res.status(400).json({ error: error.message });
        }
    }
}
//# sourceMappingURL=company.controller.js.map