import { AuthService } from "./auth.service";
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
            // Set token as httpOnly cookie
            res.cookie("token", result.token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production", // Secure in production
                sameSite: "strict",
                maxAge: 60 * 60 * 1000, // 1 hour
            });
            // Return user without token (token in cookie)
            res.json({ message: "Login successful", user: result.user });
        }
        catch (error) {
            res.status(401).json({ error: error.message });
        }
    }
}
//# sourceMappingURL=auth.controller.js.map