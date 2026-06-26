import { useEffect, useState } from "react";

import Sidebar from "../../components/dashboard/Sidebar";
import Navbar from "../../components/dashboard/Navbar";
import StatCard from "../../components/dashboard/StatCard";
import ActivityTable from "../../components/dashboard/ActivityTable";
import LiveAlerts from "../../components/dashboard/LiveAlerts";
import LiveIncidents from "../../components/dashboard/LiveIncidents";
import ThreatChart from "../../components/dashboard/ThreatChart";
import SeverityChart from "../../components/dashboard/SeverityChart";
import { getDashboardStats } from "../../services/dashboardService";
import { getActivities } from "../../services/activityService";

import socket from "../../services/socketService";

function DashboardPage() {
  const [stats, setStats] = useState(null);

  const [activities, setActivities] =
    useState([]);

  const [alerts, setAlerts] =
    useState([]);

  const [incidents, setIncidents] =
    useState([]);

  const fetchStats = async () => {
    try {
      const data =
        await getDashboardStats();

      setStats(data.statistics);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchActivities =
    async () => {
      try {
        const data =
          await getActivities();

        setActivities(
          data.activities
        );
      } catch (error) {
        console.error(error);
      }
    };

  useEffect(() => {
    fetchStats();
    fetchActivities();

    socket.on(
      "newAlert",
      (alert) => {
        setAlerts((prev) => [
          alert,
          ...prev,
        ]);
      }
    );

    socket.on(
      "newIncident",
      (incident) => {
        setIncidents((prev) => [
          incident,
          ...prev,
        ]);
      }
    );

    return () => {
      socket.off("newAlert");
      socket.off("newIncident");
    };
  }, []);

  return (
    <div className="flex bg-gray-100 min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <div className="p-6">
          <div className="grid grid-cols-4 gap-4">
            <StatCard
              title="Users"
              value={
                stats?.totalUsers || 0
              }
            />

            <StatCard
              title="Alerts"
              value={
                stats?.totalAlerts || 0
              }
            />

            <StatCard
              title="Incidents"
              value={
                stats?.totalIncidents || 0
              }
            />

            <StatCard
              title="Logs"
              value={
                stats?.totalLogs || 0
              }
            />
          </div>
          <div className="grid grid-cols-2 gap-6 mt-6">
            <ThreatChart stats={stats} />

            <SeverityChart />
          </div>
          <ActivityTable
            activities={activities}
          />

          <LiveAlerts
            alerts={alerts}
          />

          <LiveIncidents
            incidents={incidents}
          />
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;