import { Router } from "express";
import { ai, AI_MODEL } from "../config/ai.js";

const router = Router();

// Temporary in-memory store until PostgreSQL is wired up
const cases = [];

// GET /intake - list all captured cases
router.get("/", (req, res) => {
  res.json({ count: cases.length, cases });
});

// POST /intake - receive form data (application/x-www-form-urlencoded) OR JSON
router.post("/", async (req, res) => {
  const { council, channel, citizen_name, contact, message } = req.body;

  if (!message || !message.trim()) {
    return res.status(400).json({ error: "Citizen message is required." });
  }

  let aiTriage = null;
  let aiStatus = "processed";

  try {
    const completion = await ai.chat.completions.create({
      model: AI_MODEL,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: `You triage citizen requests for Maltese Local Councils (Santa Lucija, Dingli, Swieqi, Fgura).
Return ONLY valid JSON with keys:
- language ("en" or "mt")
- category ("infrastructure", "cleanliness", "traffic", "lighting", "other")
- priority ("low", "medium", "high", "urgent")
- summary (1 short English sentence)
- external_dependency (null or external utility/agency name if needed)
- draft_reply (polite acknowledgement in the citizen's language)`,
        },
        {
          role: "user",
          content: `Council: ${council || "Santa Lucija"}\nChannel: ${channel || "web_form"}\nMessage: ${message}`,
        },
      ],
    });

    aiTriage = JSON.parse(completion.choices[0].message.content);
  } catch (err) {
    // Still capture the form submission even if Ollama isn't started yet
    aiStatus = `pending_ai (${err.message})`;
  }

  const newCase = {
    id: `CASE-2026-${String(cases.length + 1).padStart(4, "0")}`,
    council: council || "Santa Lucija",
    channel: channel || "web_form",
    citizen_name: citizen_name || "Anonymous",
    contact: contact || "Not provided",
    message: message.trim(),
    status: "New",
    ai_status: aiStatus,
    ai_triage: aiTriage,
    created_at: new Date().toISOString(),
  };

  cases.unshift(newCase);

  res.status(201).json({
    message: "Citizen request captured successfully",
    case: newCase,
  });
});

export default router;
