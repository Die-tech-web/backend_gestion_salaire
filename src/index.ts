import express, { Request, Response } from "express";
import cors from "cors";
import authRoutes from "./module/auth/auth.routes";
import companyRoutes from "./module/companies/company.routes";
import superAdminRoutes from "./module/super-admin/super.route";
import employerRoutes from "./module/employer/employer.routes";
import bulletinSalaireRoutes from "./module/bulletin-salaire/bulletin-salaire.routes";
import payRunRoutes from "./module/pay-run/pay-run.routes";
import paymentRoutes from "./module/payment/payment.routes";
import pointageRoutes from "./module/pointage/pointage.routes";
import avancesRoutes from "./module/avances/avances.routes";
import congesRoutes from "./module/conges/conges.routes";
import paginationRoutes from "./module/pagination";
import settingsRoutes from "./module/settings/settings.routes";

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (mobile apps, curl, etc.)
    if (!origin) return callback(null, true);

    // Allow localhost origins for development
    if (origin.startsWith('http://localhost:')) {
      return callback(null, true);
    }

    return callback(new Error('Not allowed by CORS'));
  },
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  credentials: true
}));

app.use(express.json());

// Serve static files from uploads directory
app.use('/uploads', express.static('uploads'));

// Routes
app.use("/auth", authRoutes);
app.use("/companies", companyRoutes);
app.use("/super-admin", superAdminRoutes);
app.use("/employer", employerRoutes);
app.use("/bulletin-salaire", bulletinSalaireRoutes);
app.use("/pay-run", payRunRoutes);
app.use("/payment", paymentRoutes);
app.use("/pointage", pointageRoutes);
app.use("/avances", avancesRoutes);
app.use("/conges", congesRoutes);
app.use("/pagination", paginationRoutes);
app.use("/settings", settingsRoutes);

app.get("/", (_req: Request, res: Response) => {
  res.json({ message: "API Gestion Salaire Server" });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
