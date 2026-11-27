import Incident from "../models/Incident.js";

import {
  emitIncidentCreated,
  emitDashboardUpdated,
} from "../../../services/realtimeService.js";
export const createIncident = async ({
  userId,
  incidentType,
  severity,
  description,
  responseAction,
}) => {
  try {
    const incident =
      await Incident.create({
        userId,
        incidentType,
        severity,
        description,
        responseAction,
      });

    emitIncidentCreated(
      incident
    );
    emitDashboardUpdated({
      type: "INCIDENT_CREATED",
      incidentId: incident._id,
    });

    return incident;
  } catch (error) {
    console.error(error);
  }
};