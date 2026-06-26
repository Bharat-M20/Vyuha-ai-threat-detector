import User from "../../auth/models/User.js";
import Alert from "../../alerts/models/Alert.js";
import Incident from "../../incidents/models/Incident.js";
import ActivityLog from "../../logs/models/ActivityLog.js";

import { createLog } from "../../logs/services/logService.js";

export const getDashboard = async (req, res) => {
  try {
    await createLog({
      userId: req.user.userId,
      action: "DASHBOARD_ACCESS",
      ipAddress: req.ip,
      status: "SUCCESS",
      details: "Admin dashboard accessed",
    });

    const totalUsers = await User.countDocuments();

    const totalAlerts = await Alert.countDocuments();

    const totalIncidents = await Incident.countDocuments();

    const totalLogs = await ActivityLog.countDocuments();

    res.status(200).json({
      success: true,
      statistics: {
        totalUsers,
        totalAlerts,
        totalIncidents,
        totalLogs,
      },
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};
export const getRecentActivities = async (
  req,
  res
) => {
  try {
    const activities = await ActivityLog.find()
      .sort({ createdAt: -1 })
      .limit(10);

    res.status(200).json({
      success: true,
      activities,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};