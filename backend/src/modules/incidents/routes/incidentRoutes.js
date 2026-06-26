import express from "express";

import authMiddleware from "../../../middleware/authMiddleware.js";

import {
  getAllIncidents,
  resolveIncident,
} from "../controllers/incidentController.js";

const router = express.Router();

router.get(
  "/",
  authMiddleware,
  getAllIncidents
);

router.put(
  "/:id/resolve",
  authMiddleware,
  resolveIncident
);

export default router;