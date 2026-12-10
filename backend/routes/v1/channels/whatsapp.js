import { Router } from "express";
import { ingestRequest } from "../../../services/caseService.js";

const router = Router();

// Meta Webhook Verification (GET)
router.get("/", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === (process.env.META_VERIFY_TOKEN || "kunsill_verify_2026")) {
    return res.status(200).send(challenge);
  }
  return res.sendStatus(403);
});

// Incoming WhatsApp Message (POST - supports real Meta webhook payload OR direct test JSON)
router.post("/", async (req, res) => {
  const entry = req.body.entry?.[0]?.changes?.[0]?.value;
  const waMsg = entry?.messages?.[0];
  const waContact = entry?.contacts?.[0];

  const message = waMsg?.text?.body || req.body.message;
  const contact = waMsg?.from || req.body.contact;
  const citizen_name = waContact?.profile?.name || req.body.citizen_name || "WhatsApp Resident";
  const council = req.body.council || "Santa Lucija";

  if (!message) {
    // Acknowledge non-text status webhooks from Meta with 200 OK
    return res.sendStatus(200);
  }

  const created = await ingestRequest({
    council,
    channel: "whatsapp",
    citizen_name,
    contact,
    message,
    external_ref: waMsg?.id || null,
  });

  res.status(201).json({ message: "WhatsApp request logged", case: created });
});

export default router;
