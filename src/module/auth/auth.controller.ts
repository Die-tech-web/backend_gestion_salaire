import type { Request, Response } from "express";
import { AuthService } from "./auth.service";
import type { LoginData } from "./auth.service";
import { setAuthCookies } from "../../cookies/cookies";

export class AuthController {
  static async login(req: Request, res: Response): Promise<Response> {
    try {
      const { email, password }: LoginData = req.body;

      if (!email || !password) {
        return res
          .status(400)
          .json({ error: "Email and password are required" });
      }

      const result = await AuthService.login({ email, password });

      // Set token cookies (generic + per-role)
      setAuthCookies(res, result.user.role as any, result.token);

      // Return user with token for frontend storage
      return res.json({ message: "Login successful", user: result.user, token: result.token });
    } catch (error: any) {
      return res.status(401).json({ error: error.message });
    }
  }

  static async me(req: Request, res: Response): Promise<Response> {
    try {
      // User is already authenticated via middleware
      const user = (req as any).user;
      return res.json({ user });
    } catch (error: any) {
      return res.status(500).json({ error: "Internal server error" });
    }
  }
}
