import { Router } from "express";
import { ingestRequest } from "../../../services/caseService.js";

const router = Router();

router.post ("/", async (req, res) => {
  const { council, citizen_name, contact, message } = req.body;
	console.log ("---------------", req.body)
  const created = await ingestRequest({
    council,
    channel: "web",
    citizen_name,
    contact,
    message,
  });
	console.log ("-======================", created);
  res.status(201).json({ message: "Web request logged", case: created });
});

export default router;
