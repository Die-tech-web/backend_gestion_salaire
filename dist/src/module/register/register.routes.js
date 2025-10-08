import { Router } from "express";
import { RegisterController } from "./register.controller";
console.log("Register routes file loaded");
const router = Router();
router.get("/", (req, res) => {
    console.log("GET /api/register hit");
    res.json({ message: "Register route is mounted and working" });
});
router.post("/", RegisterController.register);
console.log("Register router exported");
export default router;
//# sourceMappingURL=register.routes.js.map