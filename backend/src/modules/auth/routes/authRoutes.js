import express from "express";

import {
  registerUser,
  loginUser,
  getProfile,
  simulateBruteForce,
} from "../controllers/authController.js";

import authMiddleware from "../../../middleware/authMiddleware.js";

const router = express.Router();


/*
  ==========================================
  PUBLIC AUTHENTICATION
  ==========================================
*/

router.post(
  "/register",
  registerUser
);

router.post(
  "/login",
  loginUser
);


/*
  ==========================================
  PROTECTED AUTHENTICATION
  ==========================================
*/

router.get(
  "/profile",
  authMiddleware,
  getProfile
);


/*
  ==========================================
  SECURITY DEMONSTRATION
  ==========================================

  Only an authenticated user can
  trigger the simulation.

  The simulation only affects
  req.user.userId.
*/

router.post(
  "/simulate-bruteforce",
  authMiddleware,
  simulateBruteForce
);


export default router;