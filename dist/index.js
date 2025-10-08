import express from "express";
import cors from "cors";
import authRoutes from "./module/auth/auth.routes";
import companyRoutes from "./module/companies/company.routes";
import registerRoutes from "./module/register/register.routes";
const app = express();
const PORT = process.env.PORT || 3000;
// Middleware
app.use(cors());
app.use(express.json());
// Routes
app.use("/login", authRoutes);
app.use("/companies", companyRoutes);
app.use("/register", registerRoutes);
app.get("/", (req, res) => {
    res.json({ message: "API Gestion Salaire Server" });
});
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
//# sourceMappingURL=index.js.map