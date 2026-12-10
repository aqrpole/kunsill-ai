import { Router } from "express";
import { ingestRequest } from "../../../services/caseService.js";

const router = Router();

router.post("/", async (req, res) => {
  const { council, citizen_name, from, subject, body, message, message_id } = req.body;
  const combinedText = subject ? `[Subject: ${subject}] ${body || message}` : body || message;

  const created = await ingestRequest({
    council,
    channel: "email",
    citizen_name: citizen_name || from || "Email Sender",
    contact: from || req.body.contact,
    message: combinedText,
    external_ref: message_id || null,
  });

  res.status(201).json({ message: "Email request logged", case: created });
});

export default router;
