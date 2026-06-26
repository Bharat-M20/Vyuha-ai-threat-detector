function LiveIncidents({
  incidents,
}) {
  return (
    <div className="bg-white p-4 rounded-lg shadow mt-6">
      <h2 className="text-xl font-bold mb-4">
        Live Incidents
      </h2>

      {incidents.length === 0 ? (
        <p>No Incidents Yet</p>
      ) : (
        incidents.map(
          (incident, index) => (
            <div
              key={index}
              className="border-b py-2"
            >
              <p>
                <strong>Type:</strong>{" "}
                {incident.incidentType}
              </p>

              <p>
                <strong>Severity:</strong>{" "}
                {incident.severity}
              </p>

              <p>
                {incident.description}
              </p>
            </div>
          )
        )
      )}
    </div>
  );
}

export default LiveIncidents;