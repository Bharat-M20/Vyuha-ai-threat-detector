import express from "express";
import cors from "cors";

import authRoutes from "./modules/auth/routes/authRoutes.js";
import dashboardRoutes from "./modules/dashboard/routes/dashboardRoutes.js";
import alertRoutes from "./modules/alerts/routes/alertRoutes.js";
import incidentRoutes from "./modules/incidents/routes/incidentRoutes.js";
import aiAnalystRoutes from "./modules/aiAnalyst/routes/aiAnalystRoutes.js";
import simulationRoutes from "./modules/simulation/routes/simulationRoutes.js";

const app = express();
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Vyuha AI Backend Running");
});

app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/alerts", alertRoutes);
app.use("/api/incidents", incidentRoutes);
app.use("/api/ai-analyst", aiAnalystRoutes);
app.use("/api/simulation",simulationRoutes);
export default app;
