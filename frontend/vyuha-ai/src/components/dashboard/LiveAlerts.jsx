function LiveAlerts({ alerts }) {
  return (
    <div className="bg-white p-4 rounded-lg shadow mt-6">
      <h2 className="text-xl font-bold mb-4">
        Live Alerts
      </h2>

      {alerts.length === 0 ? (
        <p>No Alerts Yet</p>
      ) : (
        alerts.map((alert, index) => (
          <div
            key={index}
            className="border-b py-2"
          >
            <p>
              <strong>Type:</strong>{" "}
              {alert.alertType}
            </p>

            <p>
              <strong>Severity:</strong>{" "}
              {alert.severity}
            </p>

            <p>
              {alert.description}
            </p>
          </div>
        ))
      )}
    </div>
  );
}

export default LiveAlerts;