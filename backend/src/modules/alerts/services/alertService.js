import Alert from "../models/Alert.js";

import {
  emitAlertCreated,
  emitDashboardUpdated,
} from "../../../services/realtimeService.js";
export const createAlert = async ({
  userId,
  alertType,
  severity,
  description,
}) => {
  try {
    const alert = await Alert.create({
      userId,
      alertType,
      severity,
      description,
    });

    emitAlertCreated(alert);
    emitDashboardUpdated({
      type: "ALERT_CREATED",
      alertId: alert._id,
    });

    return alert;
  } catch (error) {
    console.error(error);
  }
};