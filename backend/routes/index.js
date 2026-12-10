import { Router }   from "express";
import { AI_MODEL } from "../config/ai.js";

const router = Router();

router.get ("/health", (req, res) => {
  res.json({
    status: "ok",
    provider: process.env.AI_PROVIDER || "ollama",
    model: AI_MODEL,
    timestamp: new Date().toISOString(),
  });
});

export default router;
