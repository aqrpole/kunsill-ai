import { Router }       from "express";
import { AI_MODEL }     from "../../config/ai.js";
import casesRouter      from "./cases.js";
import webChannel       from "./channels/web.js";
import walkinChannel    from "./channels/walkin.js";
import phoneChannel     from "./channels/phone.js";
import whatsappChannel  from "./channels/whatsapp.js";
import messengerChannel from "./channels/messenger.js";
import emailChannel     from "./channels/email.js";
import triageRoutes     from "./triage.js";
import authRoutes       from "./auth.js";
import alertRoutes      from "./alerts.js";
import teamRoutes       from "./team.js";

import systemRoutes     from "./system.js";

const router = Router();

router.get ("/health", (req, res) => {
  res.json({
    version: "v1",
    status: "ok",
    provider: process.env.AI_PROVIDER || "ollama",
    model: AI_MODEL,
  });
});

router.use("/cases", casesRouter);
router.use ("/channels/web", webChannel);
router.use("/channels/walkin", walkinChannel);
router.use("/channels/phone", phoneChannel);
router.use("/channels/whatsapp", whatsappChannel);
router.use("/channels/messenger", messengerChannel);
router.use("/channels/email", emailChannel);

router.use ("/triage", triageRoutes);

router.use ("/auth", authRoutes);
router.use ("/alerts", alertRoutes);
router.use ("/team", teamRoutes);

router.use ("/system", systemRoutes);

export default router;
