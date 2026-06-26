import { useEffect, useState } from "react";

import Sidebar from "../../components/dashboard/Sidebar";
import Navbar from "../../components/dashboard/Navbar";

import AlertTable from "../../components/dashboard/AlertTable";

import {
  getAlerts,
  resolveAlert,
} from "../../services/alertService";

function AlertsPage() {
  const [alerts, setAlerts] =
    useState([]);

  const fetchAlerts =
    async () => {
      try {
        const data =
          await getAlerts();

        setAlerts(
          data.alerts
        );
      } catch (error) {
        console.error(error);
      }
    };

  const handleResolve =
    async (id) => {
      try {
        await resolveAlert(id);

        fetchAlerts();
      } catch (error) {
        console.error(error);
      }
    };

  useEffect(() => {
    fetchAlerts();
  }, []);

  return (
    <div className="flex bg-gray-100 min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <div className="p-6">
          <AlertTable
            alerts={alerts}
            onResolve={
              handleResolve
            }
          />
        </div>
      </div>
    </div>
  );
}

export default AlertsPage;