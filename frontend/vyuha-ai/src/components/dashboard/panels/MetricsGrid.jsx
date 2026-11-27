import React from "react";
import { MdSecurity, MdSpeed, MdBlock, MdTimer } from "react-icons/md";
import MetricCard from "../cards/MetricCard";

function MetricsGrid({ stats }) {
  const activeThreats = stats?.activeThreats ?? 0;
  const eventsPerMinute = stats?.eventsPerMinute ?? 0;
  const autoBlocked = stats?.autoBlocked ?? 0;
  const mttd = stats?.mttd ?? "1.4s";

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <MetricCard
        title="Active Threats"
        value={activeThreats}
        subtitle="Pending SOC triage"
        icon={<MdSecurity size={20} />}
        color="red"
        trend={activeThreats > 0 ? `${activeThreats} open` : "Nominal"}
        trendPositive={activeThreats === 0}
      />

      <MetricCard
        title="Ingestion Velocity"
        value={eventsPerMinute}
        subtitle="Network & auth events"
        unit="eps"
        icon={<MdSpeed size={20} />}
        color="blue"
        trend="Live stream"
        trendPositive={true}
      />

      <MetricCard
        title="Automated Mitigations"
        value={autoBlocked}
        subtitle="Isolated attack vectors"
        icon={<MdBlock size={20} />}
        color="yellow"
        trend="Policy active"
        trendPositive={true}
      />

      <MetricCard
        title="Mean Time to Detect (MTTD)"
        value={mttd}
        subtitle="Average ML classification speed"
        icon={<MdTimer size={20} />}
        color="green"
        trend="Sub-2s SLA"
        trendPositive={true}
      />
    </div>
  );
}

export default MetricsGrid;