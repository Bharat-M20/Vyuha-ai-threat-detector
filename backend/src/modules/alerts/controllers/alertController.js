import Alert from "../models/Alert.js";

import {
  emitAlertResolved,
  emitDashboardUpdated,
} from "../../../services/realtimeService.js";


/*
  GET ALERTS

  ADMIN:
  Can see all alerts.

  USER:
  Can see only their own alerts.
*/
export const getAllAlerts = async (req, res) => {
  try {
    const query =
      req.user.role === "admin"
        ? {}
        : {
            userId: req.user.userId,
          };

    const alerts = await Alert.find(query)
      .sort({
        createdAt: -1,
      });

    res.status(200).json({
      success: true,
      alerts,
    });

  } catch (error) {

    console.error(
      "Get Alerts Error:",
      error
    );

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};


/*
  RESOLVE ALERT

  ADMIN:
  Can resolve any alert.

  USER:
  Can resolve only their own alert.
*/
export const resolveAlert = async (req, res) => {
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

    const alert =
      await Alert.findOneAndUpdate(
        query,
        {
          status: "RESOLVED",
        },
        {
          new: true,
        }
      );

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: "Alert not found or access denied",
      });
    }

    emitAlertResolved(alert);

    emitDashboardUpdated({
      type: "ALERT_RESOLVED",
      alertId: alert._id,
    });

    res.status(200).json({
      success: true,
      alert,
    });

  } catch (error) {

    console.error(
      "Resolve Alert Error:",
      error
    );

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};