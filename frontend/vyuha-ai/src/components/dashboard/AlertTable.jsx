function AlertTable({
  alerts,
  onResolve,
}) {
  return (
    <div className="bg-white p-5 rounded-lg shadow">
      <h2 className="text-xl font-bold mb-4">
        Alert Center
      </h2>

      <table className="w-full">
        <thead>
          <tr>
            <th>Type</th>
            <th>Severity</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {alerts.map((alert) => (
            <tr key={alert._id}>
              <td>
                {alert.alertType}
              </td>

              <td>
                {alert.severity}
              </td>

              <td>
                {alert.status}
              </td>

              <td>
                {alert.status ===
                "OPEN" ? (
                  <button
                    onClick={() =>
                      onResolve(
                        alert._id
                      )
                    }
                  >
                    Resolve
                  </button>
                ) : (
                  "Completed"
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default AlertTable;