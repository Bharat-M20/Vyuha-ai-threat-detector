import Alert from "../models/Alert.js";

import { getIO } from "../../../services/socketService.js";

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

    const io = getIO();

    if (io) {
      io.emit("newAlert", alert);
    }

    return alert;
  } catch (error) {
    console.error("Alert Creation Failed");
  }
};