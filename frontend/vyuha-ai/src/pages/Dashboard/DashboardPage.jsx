import React, { useEffect, useState } from "react";
import CommandCenterLayout from "../../layouts/CommandCenterLayout";
import SectionHeader from "../../components/common/SectionHeader";
import MetricsGrid from "../../components/dashboard/panels/MetricsGrid";
import ThreatAnalytics from "../../components/dashboard/panels/ThreatAnalytics";
import ThreatFeed from "../../components/dashboard/panels/ThreatFeed";
import ResponseFeed from "../../components/dashboard/panels/ResponseFeed";
import MissionTimeline from "../../components/dashboard/panels/MissionTimeline";
import AIAnalyst from "../../components/dashboard/panels/AIAnalyst";
import EventVolume from "../../components/dashboard/panels/EventVolume";
import AttackSurfaceHeatMap from "../../components/dashboard/panels/AttackSurfaceHeatMap";
import Button from "../../components/common/Button";
import { getDashboardStats } from "../../services/dashboardService";
import { useSocket } from "../../hooks/useSocket";
import { MdRefresh } from "react-icons/md";

function DashboardPage() {
  const socket = useSocket();
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDashboard = async () => {
    try {
      setRefreshing(true);
      const data = await getDashboardStats();
      setStats(data.statistics);
      setAnalytics(data.analytics);
    } catch (error) {
      console.error("Dashboard Error:", error);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  /* Real-time Socket sync */
  useEffect(() => {
    if (!socket) return;

    const refreshDashboard = () => {
      fetchDashboard();
    };

    socket.on("dashboard:updated", refreshDashboard);
    socket.on("alert:created", refreshDashboard);
    socket.on("alert:resolved", refreshDashboard);
    socket.on("incident:created", refreshDashboard);
    socket.on("incident:resolved", refreshDashboard);

    return () => {
      socket.off("dashboard:updated", refreshDashboard);
      socket.off("alert:created", refreshDashboard);
      socket.off("alert:resolved", refreshDashboard);
      socket.off("incident:created", refreshDashboard);
      socket.off("incident:resolved", refreshDashboard);
    };
  }, [socket]);

  return (
    <CommandCenterLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <SectionHeader
          tag="Security Operations Center"
          title="Security Overview"
          subtitle="Real-time multi-stage threat detection, exposure mapping, and automated incident containment."
          actions={
            <Button
              variant="outline"
              size="sm"
              icon={MdRefresh}
              loading={refreshing}
              onClick={fetchDashboard}
            >
              Refresh Telemetry
            </Button>
          }
        />

        {/* 1. KPI Telemetry Metrics */}
        <MetricsGrid stats={stats} />

        {/* 2. Threat Severity Analytics & Containment Status */}
        <ThreatAnalytics analytics={analytics} />

        {/* 3. Threat Intelligence Feed + Automated Response Feed */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <ThreatFeed />
          <ResponseFeed />
        </div>

        {/* 4. Attack Surface Heat Map + Event Ingestion Volume */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <AttackSurfaceHeatMap />
          <EventVolume />
        </div>

        {/* 5. Activity Timeline */}
        <MissionTimeline />

        {/* 6. AI Security Analyst Interactive Assistant */}
        <AIAnalyst />
      </div>
    </CommandCenterLayout>
  );
}

export default DashboardPage;