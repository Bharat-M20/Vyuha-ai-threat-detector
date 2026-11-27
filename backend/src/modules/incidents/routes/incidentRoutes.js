import express from "express";
import roleMiddleware from "../../../middleware/roleMiddleware.js";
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
  roleMiddleware("admin"),
  resolveIncident
);

export default router;