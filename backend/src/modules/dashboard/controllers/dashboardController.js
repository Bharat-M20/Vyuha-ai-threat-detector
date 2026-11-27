import User from "../../auth/models/User.js";
import Alert from "../../alerts/models/Alert.js";
import Incident from "../../incidents/models/Incident.js";
import ActivityLog from "../../logs/models/ActivityLog.js";

import { createLog } from "../../logs/services/logService.js";

export const getDashboard = async (req, res) => {
  try {
    const isAdmin = req.user.role === "admin";
    const userId = req.user.userId;

    /*
      -----------------------------------
      DASHBOARD ACCESS LOG
      -----------------------------------
    */

    await createLog({
      userId,
      action: "DASHBOARD_ACCESS",
      ipAddress: req.ip,
      status: "SUCCESS",
      details: isAdmin
        ? "Admin dashboard accessed"
        : "User dashboard accessed",
    });

    /*
      -----------------------------------
      DATA SCOPE
      -----------------------------------
      ADMIN  -> Organization-wide
      USER   -> Own data only
    */

    const alertMatch = isAdmin ? {} : { userId };
    const incidentMatch = isAdmin ? {} : { userId };
    const logMatch = isAdmin ? {} : { userId };

    /*
      -----------------------------------
      BASIC STATISTICS
      -----------------------------------
    */

    const totalUsers = isAdmin
      ? await User.countDocuments()
      : 1;

    const totalAlerts =
      await Alert.countDocuments(alertMatch);

    const totalIncidents =
      await Incident.countDocuments(incidentMatch);

    const totalLogs =
      await ActivityLog.countDocuments(logMatch);

    /*
      -----------------------------------
      1. ACTIVE THREATS
      -----------------------------------
      Open HIGH + MEDIUM alerts
    */

    const activeThreats =
      await Alert.countDocuments({
        ...alertMatch,
        status: "OPEN",
        severity: {
          $in: ["HIGH", "MEDIUM"],
        },
      });

    /*
      -----------------------------------
      2. EVENTS / MIN
      -----------------------------------
      Count activity logs generated
      during the last 1 minute.
    */

    const oneMinuteAgo =
      new Date(Date.now() - 60 * 1000);

    const eventsPerMinute =
      await ActivityLog.countDocuments({
        ...logMatch,
        createdAt: {
          $gte: oneMinuteAgo,
        },
      });

    /*
      -----------------------------------
      3. AUTO-BLOCKED
      -----------------------------------
      Accounts locked because of
      brute-force protection.
    */

    const autoBlocked =
      await User.countDocuments({
        ...(isAdmin ? {} : { _id: userId }),
        status: "locked",
      });

    /*
      -----------------------------------
      4. MTTD
      -----------------------------------
      Mean Time To Detect

      For every alert, compare:
      alert creation time
      with related incident creation time.

      MTTD is returned in seconds.
    */

    const alerts =
      await Alert.find(alertMatch)
        .select("_id createdAt")
        .lean();

    const alertIds = alerts.map(
      (alert) => alert._id
    );

    let mttdSeconds = 0;

    if (alertIds.length > 0) {

      const incidents =
        await Incident.find({
          ...incidentMatch,
          createdAt: { $exists: true },
        })
          .select("createdAt")
          .sort({ createdAt: 1 })
          .lean();

      if (incidents.length > 0) {

        let totalDetectionTime = 0;
        let matchedEvents = 0;

        for (const alert of alerts) {

          const incident =
            incidents.find(
              (incident) =>
                incident.createdAt >=
                alert.createdAt
            );

          if (incident) {

            const difference =
              incident.createdAt.getTime() -
              alert.createdAt.getTime();

            totalDetectionTime +=
              difference;

            matchedEvents++;
          }
        }

        if (matchedEvents > 0) {
          mttdSeconds = Math.round(
            totalDetectionTime /
              matchedEvents /
              1000
          );
        }
      }
    }

    /*
      -----------------------------------
      THREAT SEVERITY
      -----------------------------------
    */

    const severityAggregation =
      await Alert.aggregate([
        {
          $match: alertMatch,
        },
        {
          $group: {
            _id: "$severity",
            count: {
              $sum: 1,
            },
          },
        },
      ]);

    const severityDistribution = {
      HIGH: 0,
      MEDIUM: 0,
      LOW: 0,
    };

    severityAggregation.forEach(
      (item) => {
        if (
          Object.prototype.hasOwnProperty.call(
            severityDistribution,
            item._id
          )
        ) {
          severityDistribution[item._id] =
            item.count;
        }
      }
    );

    /*
      -----------------------------------
      INCIDENT STATUS
      -----------------------------------
    */

    const incidentAggregation =
      await Incident.aggregate([
        {
          $match: incidentMatch,
        },
        {
          $group: {
            _id: "$status",
            count: {
              $sum: 1,
            },
          },
        },
      ]);

    const incidentStatus = {
      OPEN: 0,
      RESOLVED: 0,
    };

    incidentAggregation.forEach(
      (item) => {
        if (
          Object.prototype.hasOwnProperty.call(
            incidentStatus,
            item._id
          )
        ) {
          incidentStatus[item._id] =
            item.count;
        }
      }
    );

    /*
      -----------------------------------
      RESPONSE
      -----------------------------------
    */

    res.status(200).json({
      success: true,

      role: req.user.role,

      statistics: {
        totalUsers,
        totalAlerts,
        totalIncidents,
        totalLogs,
      },

      metrics: {
        activeThreats,
        eventsPerMinute,
        autoBlocked,
        mttdSeconds,
      },

      analytics: {
        severityDistribution,
        incidentStatus,
      },
    });

  } catch (error) {

    console.error(
      "Dashboard Error:",
      error
    );

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};


/*
  -----------------------------------
  RECENT ACTIVITIES
  -----------------------------------

  ADMIN:
  All activities.

  USER:
  Own activities only.
*/

export const getRecentActivities = async (
  req,
  res
) => {
  try {

    const isAdmin =
      req.user.role === "admin";

    const activities =
      await ActivityLog.find(
        isAdmin
          ? {}
          : {
              userId: req.user.userId,
            }
      )
        .sort({
          createdAt: -1,
        })
        .limit(10);

    res.status(200).json({
      success: true,
      activities,
    });

  } catch (error) {

    console.error(
      "Recent Activities Error:",
      error
    );

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};