import { EmployerService } from "./employer.service";
export class EmployerController {
    static async create(req, res) {
        try {
            const entrepriseId = req.user?.entrepriseId;
            if (!entrepriseId) {
                return res.status(403).json({ error: "Entreprise non associée à l'utilisateur" });
            }
            const { nom, prenom, typeContrat, salaireBase, poste, dateEmbauche, coordonneesBancaires } = req.body;
            if (!nom || !prenom || !typeContrat || !salaireBase || !poste || !dateEmbauche) {
                return res.status(400).json({ error: "Champs requis manquants" });
            }
            const employe = await EmployerService.createEmploye(entrepriseId, {
                nom,
                prenom,
                typeContrat,
                salaireBase: Number(salaireBase),
                poste,
                dateEmbauche,
                coordonneesBancaires: coordonneesBancaires ?? null,
            });
            return res.status(201).json({ message: "Employé créé", employe });
        }
        catch (error) {
            return res.status(400).json({ error: error.message });
        }
    }
    static async list(req, res) {
        try {
            const entrepriseId = req.user?.entrepriseId;
            if (!entrepriseId) {
                return res.status(403).json({ error: "Entreprise non associée à l'utilisateur" });
            }
            const employes = await EmployerService.listEmployes(entrepriseId);
            return res.json({ employes });
        }
        catch (error) {
            return res.status(400).json({ error: error.message });
        }
    }
    static async update(req, res) {
        try {
            const entrepriseId = req.user?.entrepriseId;
            if (!entrepriseId) {
                return res.status(403).json({ error: "Entreprise non associée à l'utilisateur" });
            }
            const employeId = Number(req.params.employeId);
            if (!employeId || Number.isNaN(employeId)) {
                return res.status(400).json({ error: "ID invalide" });
            }
            const employe = await EmployerService.updateEmploye(entrepriseId, employeId, req.body);
            return res.json({ message: "Employé modifié", employe });
        }
        catch (error) {
            return res.status(400).json({ error: error.message });
        }
    }
    static async remove(req, res) {
        try {
            const entrepriseId = req.user?.entrepriseId;
            if (!entrepriseId) {
                return res.status(403).json({ error: "Entreprise non associée à l'utilisateur" });
            }
            const employeId = Number(req.params.employeId);
            if (!employeId || Number.isNaN(employeId)) {
                return res.status(400).json({ error: "ID invalide" });
            }
            const employe = await EmployerService.deleteEmploye(entrepriseId, employeId);
            return res.json({ message: "Employé supprimé", employe });
        }
        catch (error) {
            return res.status(400).json({ error: error.message });
        }
    }
}
//# sourceMappingURL=employer.controller.js.map