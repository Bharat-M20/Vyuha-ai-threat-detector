import ActivityLog from "../models/ActivityLog.js";

export const createLog = async ({
  userId,
  action,
  ipAddress,
  status,
  details,
}) => {
  try {
    await ActivityLog.create({
      userId,
      action,
      ipAddress,
      status,
      details,
    });
  } catch (error) {
    console.error("Log Creation Failed");
  }
};