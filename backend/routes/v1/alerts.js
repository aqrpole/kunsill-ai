import express from "express";
import { getActiveAlerts } from "../../controllers/auth.js";

const router = express.Router();

// GET /api/v1/alerts/active
router.get("/active", getActiveAlerts);

export default router;
