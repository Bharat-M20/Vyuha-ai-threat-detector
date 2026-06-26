import express from "express";

import authMiddleware from "../../../middleware/authMiddleware.js";
import roleMiddleware from "../../../middleware/roleMiddleware.js";

import {
  getDashboard,
  getRecentActivities,
} from "../controllers/dashboardController.js";

const router = express.Router();

router.get(
  "/",
  authMiddleware,
  roleMiddleware("admin"),
  getDashboard
);

router.get(
  "/activities",
  authMiddleware,
  roleMiddleware("admin"),
  getRecentActivities
);

export default router;