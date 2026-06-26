function IncidentTable({
  incidents,
  onResolve,
}) {
  return (
    <div className="bg-white p-5 rounded-lg shadow">
      <h2 className="text-xl font-bold mb-4">
        Incident Center
      </h2>

      <table className="w-full">
        <thead>
          <tr>
            <th>Type</th>
            <th>Severity</th>
            <th>Status</th>
            <th>Response</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {incidents.map(
            (incident) => (
              <tr key={incident._id}>
                <td>
                  {
                    incident.incidentType
                  }
                </td>

                <td>
                  {incident.severity}
                </td>

                <td>
                  {incident.status}
                </td>

                <td>
                  {
                    incident.responseAction
                  }
                </td>

                <td>
                  {incident.status ===
                  "OPEN" ? (
                    <button
                      onClick={() =>
                        onResolve(
                          incident._id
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
            )
          )}
        </tbody>
      </table>
    </div>
  );
}

export default IncidentTable;