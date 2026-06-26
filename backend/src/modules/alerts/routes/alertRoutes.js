import express from "express";

import authMiddleware from "../../../middleware/authMiddleware.js";

import {
  getAllAlerts,
  resolveAlert,
} from "../controllers/alertController.js";

const router = express.Router();

router.get(
  "/",
  authMiddleware,
  getAllAlerts
);

router.put(
  "/:id/resolve",
  authMiddleware,
  resolveAlert
);

export default router;