import express from "express";

import authMiddleware from "../../../middleware/authMiddleware.js";
import roleMiddleware from "../../../middleware/roleMiddleware.js";

import {
  getTestUsers,
  runBruteForceSimulation,
  runPortScanSimulation,
  runResetTestUser,
} from "../controllers/simulationController.js";

const router = express.Router();


/*
  ==========================================
  ADMIN-ONLY SIMULATION LAB
  ==========================================
*/


/*
  Get available test users.
*/

router.get(
  "/users",
  authMiddleware,
  roleMiddleware("admin"),
  getTestUsers
);


/*
  Simulate brute force.
*/

router.post(
  "/bruteforce",
  authMiddleware,
  roleMiddleware("admin"),
  runBruteForceSimulation
);


/*
  Simulate port scan.
*/

router.post(
  "/port-scan",
  authMiddleware,
  roleMiddleware("admin"),
  runPortScanSimulation
);


/*
  Reset test user account.
*/

router.post(
  "/reset-user",
  authMiddleware,
  roleMiddleware("admin"),
  runResetTestUser
);


export default router;