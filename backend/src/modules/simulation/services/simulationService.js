import User from "../../auth/models/User.js";

import { createAlert } from "../../alerts/services/alertService.js";
import { createIncident } from "../../incidents/services/incidentService.js";
import { createLog } from "../../logs/services/logService.js";


/*
  ==========================================
  BRUTE FORCE SIMULATION
  ==========================================
*/

export const simulateBruteForceAttack = async ({
  targetUserId,
  ipAddress,
}) => {

  const user = await User.findOne({
    _id: targetUserId,
    role: "user",
  });

  if (!user) {
    throw new Error(
      "Target test user not found"
    );
  }

  if (user.status === "locked") {
    throw new Error(
      "Target user account is already locked"
    );
  }

  /*
    Simulate five failed attempts.
  */

  user.failedLoginAttempts = 5;
  user.status = "locked";

  await user.save();

  /*
    Create HIGH security alert.
  */

  const alert = await createAlert({
    userId: user._id,

    alertType:
      "BRUTE_FORCE_ATTEMPT",

    severity: "HIGH",

    description:
      `Simulated brute-force attack detected against ${user.email}`,
  });

  /*
    Create security incident.
  */

  const incident = await createIncident({
    userId: user._id,

    incidentType:
      "ACCOUNT_LOCKED",

    severity: "HIGH",

    description:
      `Account ${user.email} automatically locked after simulated brute-force activity`,

    responseAction:
      "Account automatically locked by Vyuha AI",
  });

  /*
    Activity log.
  */

  await createLog({
    userId: user._id,

    action:
      "BRUTE_FORCE_SIMULATION",

    ipAddress,

    status: "SUCCESS",

    details:
      `Admin simulated brute-force attack against ${user.email}`,
  });

  return {
    targetUser: {
      id: user._id,
      name: user.name,
      email: user.email,
      status: user.status,
    },

    attack: {
      type: "BRUTE_FORCE",
      simulatedAttempts: 5,
      detected: true,
    },

    response: {
      alertCreated: Boolean(alert),
      incidentCreated: Boolean(incident),
      accountLocked: true,
    },

    alert,
    incident,
  };
};


/*
  ==========================================
  PORT SCAN SIMULATION
  ==========================================
*/

export const simulatePortScan = async ({
  targetUserId,
  ipAddress,
}) => {

  const user = await User.findOne({
    _id: targetUserId,
    role: "user",
  });

  if (!user) {
    throw new Error(
      "Target test user not found"
    );
  }

  /*
    Synthetic ports used for the simulation.

    No real network traffic is generated.
  */

  const scannedPorts = [
    21,
    22,
    23,
    25,
    53,
    80,
    110,
    139,
    443,
    445,
    3306,
    5432,
    8080,
  ];

  /*
    Create HIGH security alert.
  */

  const alert = await createAlert({
    userId: user._id,

    alertType:
      "PORT_SCAN_DETECTED",

    severity: "HIGH",

    description:
      `Simulated port scan detected against ${user.email}. ${scannedPorts.length} ports were probed: ${scannedPorts.join(", ")}`,
  });

  /*
    Create reconnaissance incident.

    We do NOT lock the account because
    port scanning is reconnaissance activity,
    not an authentication attack.
  */

  const incident = await createIncident({
    userId: user._id,

    incidentType:
      "RECONNAISSANCE_ACTIVITY",

    severity: "HIGH",

    description:
      `Simulated port scanning activity detected against ${user.email}`,

    responseAction:
      "Suspicious source activity flagged for monitoring",
  });

  /*
    Activity log.
  */

  await createLog({
    userId: user._id,

    action:
      "PORT_SCAN_SIMULATION",

    ipAddress,

    status: "SUCCESS",

    details:
      `Admin simulated port scan against ${user.email}. Ports: ${scannedPorts.join(", ")}`,
  });

  return {
    targetUser: {
      id: user._id,
      name: user.name,
      email: user.email,
      status: user.status,
    },

    attack: {
      type: "PORT_SCAN",
      detected: true,
      portsScanned: scannedPorts,
      totalPorts: scannedPorts.length,
    },

    response: {
      alertCreated: Boolean(alert),
      incidentCreated: Boolean(incident),
      accountLocked: false,
      action:
        "Suspicious source activity flagged for monitoring",
    },

    alert,
    incident,
  };
};
export const resetTestUser = async ({
  targetUserId,
}) => {
  const user = await User.findOne({
    _id: targetUserId,
    role: "user",
  });

  if (!user) {
    throw new Error(
      "Target test user not found"
    );
  }

  user.status = "active";
  user.failedLoginAttempts = 0;

  await user.save();

  await createLog({
    userId: user._id,
    action: "TEST_ACCOUNT_RESET",
    status: "SUCCESS",
    details:
      `Admin reset simulation account ${user.email}`,
  });

  return {
    id: user._id,
    name: user.name,
    email: user.email,
    status: user.status,
    failedLoginAttempts:
      user.failedLoginAttempts,
  };
};