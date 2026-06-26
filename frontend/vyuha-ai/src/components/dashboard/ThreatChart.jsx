import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

function ThreatChart({ stats }) {
  const data = [
    {
      name: "Users",
      value: stats?.totalUsers || 0,
    },
    {
      name: "Alerts",
      value: stats?.totalAlerts || 0,
    },
    {
      name: "Incidents",
      value: stats?.totalIncidents || 0,
    },
    {
      name: "Logs",
      value: stats?.totalLogs || 0,
    },
  ];

  return (
    <div className="bg-white p-5 rounded-lg shadow mt-6">
      <h2 className="text-xl font-bold mb-4">
        Threat Overview
      </h2>

      <ResponsiveContainer
        width="100%"
        height={300}
      >
        <BarChart data={data}>
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />

          <Bar dataKey="value" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default ThreatChart;