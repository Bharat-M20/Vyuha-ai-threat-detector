import User from "../../auth/models/User.js";

import {
  simulateBruteForceAttack,
  simulatePortScan,
  resetTestUser,
} from "../services/simulationService.js";


/*
  ==========================================
  GET TEST USERS
  ==========================================
*/

export const getTestUsers = async (
  req,
  res
) => {
  try {

    const users = await User.find({
      role: "user",
    })
      .select(
        "_id name email status failedLoginAttempts"
      )
      .sort({
        name: 1,
      });

    res.status(200).json({
      success: true,
      users,
    });

  } catch (error) {

    console.error(
      "Get Simulation Users Error:",
      error
    );

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};


/*
  ==========================================
  BRUTE FORCE SIMULATION
  ==========================================
*/

export const runBruteForceSimulation =
  async (req, res) => {

    try {

      const {
        targetUserId,
      } = req.body;

      if (!targetUserId) {
        return res.status(400).json({
          success: false,
          message:
            "Target user is required",
        });
      }

      const result =
        await simulateBruteForceAttack({
          targetUserId,
          ipAddress: req.ip,
        });

      res.status(200).json({
        success: true,

        message:
          "Brute-force simulation completed",

        result,
      });

    } catch (error) {

      console.error(
        "Brute Force Simulation Error:",
        error
      );

      const statusCode =
        error.message.includes(
          "already locked"
        )
          ? 409
          : error.message.includes(
              "not found"
            )
          ? 404
          : 500;

      res.status(statusCode).json({
        success: false,
        message:
          error.message ||
          "Simulation failed",
      });
    }
  };


/*
  ==========================================
  PORT SCAN SIMULATION
  ==========================================
*/

export const runPortScanSimulation =
  async (req, res) => {

    try {

      const {
        targetUserId,
      } = req.body;

      if (!targetUserId) {
        return res.status(400).json({
          success: false,
          message:
            "Target user is required",
        });
      }

      const result =
        await simulatePortScan({
          targetUserId,
          ipAddress: req.ip,
        });

      res.status(200).json({
        success: true,

        message:
          "Port scan simulation completed",

        result,
      });

    } catch (error) {

      console.error(
        "Port Scan Simulation Error:",
        error
      );

      const statusCode =
        error.message.includes(
          "not found"
        )
          ? 404
          : 500;

      res.status(statusCode).json({
        success: false,
        message:
          error.message ||
          "Simulation failed",
      });
    }
  };

  export const runResetTestUser = async (
    req,
    res
  ) => {
    try {
      const { targetUserId } = req.body;

      if (!targetUserId) {
        return res.status(400).json({
          success: false,
          message: "Target user is required",
        });
      }

      const result = await resetTestUser({
        targetUserId,
      });

      res.status(200).json({
        success: true,
        message: "Test account reset successfully",
        result,
      });
    } catch (error) {
      console.error(
        "Reset Test User Error:",
        error
      );

      res.status(500).json({
        success: false,
        message:
          error.message || "Reset failed",
      });
    }
  };