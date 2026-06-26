import Incident from "../models/Incident.js";

import { getIO } from "../../../services/socketService.js";

export const createIncident = async ({
  userId,
  incidentType,
  severity,
  description,
  responseAction,
}) => {
  try {
    const incident = await Incident.create({
      userId,
      incidentType,
      severity,
      description,
      responseAction,
    });

    const io = getIO();

    if (io) {
      io.emit("newIncident", incident);
    }

    return incident;
  } catch (error) {
    console.error("Incident Creation Failed");
  }
};