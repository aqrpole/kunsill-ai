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

// Incoming Messenger Event (POST - supports real Meta messaging payload OR direct test JSON)
router.post("/", async (req, res) => {
  const messagingEvent = req.body.entry?.[0]?.messaging?.[0];

  const message = messagingEvent?.message?.text || req.body.message;
  const senderPsid = messagingEvent?.sender?.id || req.body.contact;
  const citizen_name = req.body.citizen_name || `Messenger User (${senderPsid || "Guest"})`;
  const council = req.body.council || "Santa Lucija";

  if (!message) {
    return res.sendStatus(200);
  }

  const created = await ingestRequest({
    council,
    channel: "messenger",
    citizen_name,
    contact: senderPsid,
    message,
    external_ref: messagingEvent?.message?.mid || null,
  });

  res.status(201).json({ message: "Messenger request logged", case: created });
});

export default router;
