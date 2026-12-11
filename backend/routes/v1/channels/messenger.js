import { Router } from "express";
import {
  verifyMetaWebhook,
  handleWhatsappIntake,
} from "../../../controllers/metaWebhook.js";

const router = Router();
router.get("/", verifyMetaWebhook);
router.post("/", handleWhatsappIntake);

export default router;
