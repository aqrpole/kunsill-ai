import { Router } from "express";
import { ingestRequest } from "../../../services/caseService.js";

const router = Router();

router.post("/", async (req, res) => {
  const { council, citizen_name, contact, message, staff_id } = req.body;
  const created = await ingestRequest({
    council,
    channel: "walkin",
    citizen_name,
    contact,
    message,
    external_ref: staff_id ? `counter_staff:${staff_id}` : "counter_walkin",
  });
  res.status(201).json({ message: "Walk-in counter request logged", case: created });
});

export default router;
