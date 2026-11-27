import express from "express";

import authMiddleware from "../../../middleware/authMiddleware.js";

import {
  getDashboard,
  getRecentActivities,
} from "../controllers/dashboardController.js";


const router = express.Router();


/*
  Dashboard
  Admin + User
*/
router.get(
  "/",
  authMiddleware,
  getDashboard
);


/*
  Recent activities
  Admin + User
*/
router.get(
  "/activities",
  authMiddleware,
  getRecentActivities
);


export default router;