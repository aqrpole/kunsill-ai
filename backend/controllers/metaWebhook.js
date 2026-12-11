import { createCitizenCase } from "../services/intakeService.js";

export function verifyMetaWebhook(req, res) {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];
  const expected = process.env.META_VERIFY_TOKEN || "kunsill_verify_2026";

  if (mode === "subscribe" && token === expected) {
    return res.status(200).send(challenge);
  }
  return res.sendStatus(403);
}

export async function handleWhatsappIntake(req, res) {
  const entry = req.body.entry?.[0]?.changes?.[0]?.value;
  const waMsg = entry?.messages?.[0];
  const waContact = entry?.contacts?.[0];

  const message = waMsg?.text?.body || req.body.message;
  if (!message) return res.sendStatus(200);

  const result = await createCitizenCase({
    council: req.body.council,
    channel: "whatsapp",
    citizenName:
      waContact?.profile?.name ||
      req.body.citizenName ||
      req.body.citizen_name ||
      "WhatsApp Resident",
    contact: waMsg?.from || req.body.contact,
    message,
    externalRef: waMsg?.id || null,
  });

  res.status(200).json({ message: "WhatsApp request logged", ...result });
}

export async function handleMessengerIntake(req, res) {
  const event = req.body.entry?.[0]?.messaging?.[0];
  const message = event?.message?.text || req.body.message;
  if (!message) return res.sendStatus(200);

  const senderPsid = event?.sender?.id || req.body.contact;
  const result = await createCitizenCase({
    council: req.body.council,
    channel: "messenger",
    citizenName:
      req.body.citizenName ||
      req.body.citizen_name ||
      `Messenger User (${senderPsid || "Guest"})`,
    contact: senderPsid,
    message,
    externalRef: event?.message?.mid || null,
  });

  res.status(200).json({ message: "Messenger request logged", ...result });
}
