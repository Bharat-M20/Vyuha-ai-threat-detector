import Incident from "../models/Incident.js";

import {
  emitIncidentResolved,
  emitDashboardUpdated,
} from "../../../services/realtimeService.js";


/*
  GET INCIDENTS

  ADMIN:
  Can see all incidents.

  USER:
  Can see only their own incidents.
*/
export const getAllIncidents = async (req, res) => {
  try {

    const query =
      req.user.role === "admin"
        ? {}
        : {
            userId: req.user.userId,
          };

    const incidents =
      await Incident.find(query)
        .sort({
          createdAt: -1,
        });

    res.status(200).json({
      success: true,
      incidents,
    });

  } catch (error) {

    console.error(
      "Get Incidents Error:",
      error
    );

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};


/*
  RESOLVE INCIDENT

  ADMIN:
  Can resolve any incident.

  USER:
  Can resolve only their own incident.
*/
export const resolveIncident = async (req, res) => {
  try {

    const { id } = req.params;

    const query =
      req.user.role === "admin"
        ? {
            _id: id,
          }
        : {
            _id: id,
            userId: req.user.userId,
          };

    const incident =
      await Incident.findOneAndUpdate(
        query,
        {
          status: "RESOLVED",
        },
        {
          new: true,
        }
      );

    if (!incident) {
      return res.status(404).json({
        success: false,
        message:
          "Incident not found or access denied",
      });
    }

    emitIncidentResolved(incident);

    emitDashboardUpdated({
      type: "INCIDENT_RESOLVED",
      incidentId: incident._id,
    });

    res.status(200).json({
      success: true,
      incident,
    });

  } catch (error) {

    console.error(
      "Resolve Incident Error:",
      error
    );

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};