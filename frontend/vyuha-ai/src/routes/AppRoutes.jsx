import {
  Routes,
  Route,
} from "react-router-dom";

import LoginPage from "../pages/Login/LoginPage";
import RegisterPage from "../pages/Register/RegisterPage";

import DashboardPage from "../pages/Dashboard/DashboardPage";
import AlertsPage from "../pages/Alerts/AlertsPage";
import IncidentsPage from "../pages/Incidents/IncidentsPage";
import ReportsPage from "../pages/Reports/ReportsPage";
import AIAnalystPage from "../pages/AIAnalyst/AIAnalystPage";
import MissionTimelinePage from "../pages/MissionTimeline/MissionTimelinePage";
import SimulationPage from "../pages/Simulation/SimulationPage";

import ProtectedRoute from "./ProtectedRoute";

function AppRoutes() {
  return (
    <Routes>

      {/* ============================= */}
      {/* Public Routes                 */}
      {/* ============================= */}

      <Route
        path="/"
        element={<LoginPage />}
      />

      <Route
        path="/login"
        element={<LoginPage />}
      />

      <Route
        path="/register"
        element={<RegisterPage />}
      />

      {/* ============================= */}
      {/* Protected Routes              */}
      {/* ============================= */}

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/alerts"
        element={
          <ProtectedRoute>
            <AlertsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/incidents"
        element={
          <ProtectedRoute>
            <IncidentsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/reports"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <ReportsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/timeline"
        element={
          <ProtectedRoute>
            <MissionTimelinePage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/ai-analyst"
        element={
          <ProtectedRoute>
            <AIAnalystPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/simulation"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <SimulationPage />
          </ProtectedRoute>
        }
      />

    </Routes>
  );
}

export default AppRoutes;