import { Router } from "express";
import { ingestRequest } from "../../../services/caseService.js";

const router = Router();

router.post("/", async (req, res) => {
  const { council, citizen_name, contact, message, call_duration } = req.body;
  const created = await ingestRequest({
    council,
    channel: "phone",
    citizen_name,
    contact,
    message,
    external_ref: call_duration ? `call_sec:${call_duration}` : "phone_log",
  });
  res.status(201).json({ message: "Phone call request logged", case: created });
});

export default router;
