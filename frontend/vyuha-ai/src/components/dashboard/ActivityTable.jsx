function ActivityTable({
  activities,
}) {
  return (
    <div className="bg-white mt-6 p-4 rounded-lg shadow">

      <h2 className="text-xl font-bold mb-4">
        Recent Activities
      </h2>

      <table className="w-full">

        <thead>
          <tr>
            <th>Action</th>
            <th>Status</th>
            <th>Details</th>
          </tr>
        </thead>

        <tbody>

          {activities.map(
            (activity) => (
              <tr key={activity._id}>

                <td>
                  {activity.action}
                </td>

                <td>
                  {activity.status}
                </td>

                <td>
                  {activity.details}
                </td>

              </tr>
            )
          )}

        </tbody>

      </table>

    </div>
  );
}

export default ActivityTable;