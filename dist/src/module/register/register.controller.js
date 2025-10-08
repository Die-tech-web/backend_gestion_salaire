import { RegisterService } from "./register.service";
export class RegisterController {
    static async register(req, res) {
        try {
            const { nom, prenom, email, password, role, entrepriseId } = req.body;
            // Basic validation
            if (!nom || !prenom || !email || !password || !role) {
                return res
                    .status(400)
                    .json({
                    error: "Nom, prenom, email, password, and role are required",
                });
            }
            if (!["SUPERADMIN", "ADMIN", "CAISSIER"].includes(role)) {
                return res.status(400).json({ error: "Invalid role" });
            }
            if (role !== "SUPERADMIN" && !entrepriseId) {
                return res
                    .status(400)
                    .json({ error: "EntrepriseId is required for ADMIN and CAISSIER" });
            }
            let data = { nom, prenom, email, password, role };
            if (entrepriseId !== undefined) {
                data.entrepriseId =
                    typeof entrepriseId === "string"
                        ? parseInt(entrepriseId, 10)
                        : entrepriseId;
            }
            const user = await RegisterService.register(data);
            res
                .status(201)
                .json({
                message: "User registered successfully",
                user: { id: user.id, email: user.email, role: user.role },
            });
        }
        catch (error) {
            res.status(400).json({ error: error.message });
        }
    }
}
//# sourceMappingURL=register.controller.js.map