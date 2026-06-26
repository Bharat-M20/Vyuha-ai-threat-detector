import { useEffect, useState } from "react";

import Sidebar from "../../components/dashboard/Sidebar";
import Navbar from "../../components/dashboard/Navbar";

import IncidentTable from "../../components/dashboard/IncidentTable";

import {
  getIncidents,
  resolveIncident,
} from "../../services/incidentService";

function IncidentsPage() {
  const [incidents, setIncidents] =
    useState([]);

  const fetchIncidents =
    async () => {
      try {
        const data =
          await getIncidents();

        setIncidents(
          data.incidents
        );
      } catch (error) {
        console.error(error);
      }
    };

  const handleResolve =
    async (id) => {
      try {
        await resolveIncident(id);

        fetchIncidents();
      } catch (error) {
        console.error(error);
      }
    };

  useEffect(() => {
    fetchIncidents();
  }, []);

  return (
    <div className="flex bg-gray-100 min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <div className="p-6">
          <IncidentTable
            incidents={
              incidents
            }
            onResolve={
              handleResolve
            }
          />
        </div>
      </div>
    </div>
  );
}

export default IncidentsPage;