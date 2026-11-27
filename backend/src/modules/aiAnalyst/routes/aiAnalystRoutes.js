import express from "express";

import {
  chatWithAnalyst,
} from "../controllers/aiAnalystController.js";

const router = express.Router();

router.post(
  "/chat",
  chatWithAnalyst
);

export default router;