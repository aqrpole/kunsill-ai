import express from "express";
import { loginUser } from "../../controllers/auth.js";

const router = express.Router();

// POST /api/v1/auth/login
router.post("/login", loginUser);

export default router;
