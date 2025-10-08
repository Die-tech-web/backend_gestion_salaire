import express from "express";
import cors from "cors";
import authRoutes from "./module/auth/auth.routes";
import companyRoutes from "./module/companies/company.routes";
import superAdminRoutes from "./module/super-admin/super.route";
import employerRoutes from "./module/employer/employer.routes";
const app = express();
const PORT = process.env.PORT || 3000;
// Middleware
app.use(cors());
app.use(express.json());
// Routes
app.use("/login", authRoutes);
app.use("/companies", companyRoutes);
app.use("/super-admin", superAdminRoutes);
app.use("/companies", employerRoutes);
app.get("/", (_req, res) => {
    res.json({ message: "API Gestion Salaire Server" });
});
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
//# sourceMappingURL=index.js.map