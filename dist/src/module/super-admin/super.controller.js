import { SuperAdminService } from "./supper.service";
export class SuperAdminController {
    static async createEntreprise(req, res) {
        try {
            const superAdminId = req.user?.id;
            if (!superAdminId)
                return res.status(401).json({ error: "Unauthorized" });
            const data = req.body;
            // Le service ne prend qu'un seul argument (data) pour respecter le schéma actuel
            const entreprise = await SuperAdminService.createEntreprise(data);
            return res.status(201).json({ message: "Entreprise créée", entreprise });
        }
        catch (error) {
            return res.status(400).json({ error: error.message });
        }
    }
    static async getEntreprisesBySuperAdmin(req, res) {
        try {
            const superAdminId = req.user?.id;
            if (!superAdminId)
                return res.status(401).json({ error: "Unauthorized" });
            const entreprises = await SuperAdminService.getEntreprisesBySuperAdmin(superAdminId);
            return res.json({ entreprises });
        }
        catch (error) {
            return res.status(400).json({ error: error.message });
        }
    }
    static async getAllEntreprises(_req, res) {
        try {
            const entreprises = await SuperAdminService.getAllEntreprises();
            return res.json({ entreprises });
        }
        catch (error) {
            return res.status(400).json({ error: error.message });
        }
    }
}
//# sourceMappingURL=super.controller.js.map