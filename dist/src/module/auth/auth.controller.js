import { AuthService } from "./auth.service";
import { setAuthCookies } from "../../cookies/cookies";
export class AuthController {
    static async login(req, res) {
        try {
            const { email, password } = req.body;
            if (!email || !password) {
                return res
                    .status(400)
                    .json({ error: "Email and password are required" });
            }
            const result = await AuthService.login({ email, password });
            // Set token cookies (generic + per-role)
            setAuthCookies(res, result.user.role, result.token);
            // Return user without token (token in cookie)
            return res.json({ message: "Login successful", user: result.user });
        }
        catch (error) {
            return res.status(401).json({ error: error.message });
        }
    }
}
//# sourceMappingURL=auth.controller.js.map