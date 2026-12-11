/* this takes care of AI services
 */

import { ai, AI_MODEL }   from "../config/ai.js";
import { generateCaseId } from "../utils/idGenerator.js";
import { detectLanguage } from "../utils/languageDetector.js";

// Temporary in-memory store (next step: swap with PostgreSQL pgvector queries)
const cases = [];

export function listCases(filters = {}) {
  return cases.filter((c) => {
    if (filters.council && c.council !== filters.council) return false;
    if (filters.channel && c.channel !== filters.channel) return false;
    if (filters.status && c.status !== filters.status) return false;
    return true;
  });
}

export function updateCase(id, updates) {
  const index = cases.findIndex((c) => c.id === id);
  if (index === -1) return null;

  cases[index] = {
    ...cases[index],
    ...updates,
    updated_at: new Date().toISOString(),
  };
  return cases[index];
}

export async function ingestRequest({
  council,
  channel,
  citizen_name,
  contact,
  message,
  external_ref = null,
}) {
  if (!message || !message.trim()) {
    const err = new Error("Citizen message is required.");
    err.status = 400;
    throw err;
  }

  let aiTriage = null;
  let aiStatus = "processed";

	//Deterministic language scoring (fast, capped to 300 chars, works offline)
	const cleanMessage  = message.trim ();
	const langDetection = detectLanguage (cleanMessage, {
		maxChars: 300,
		fallbackLang: "en",
	});
  try {
	  const replyLanguageName = langDetection.language === "mt" ? "Maltese" : "English";

    const completion = await ai.chat.completions.create({
      model: AI_MODEL,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: `You triage citizen requests for Maltese Local Councils (Santa Lucija, Dingli, Swieqi, Fgura).
Return ONLY valid JSON with keys:
- category ("infrastructure", "cleanliness", "traffic", "lighting", "other")
- priority ("low", "medium", "high", "urgent")
- summary (1 short English sentence)
- external_dependency (null or external utility/agency name if needed)
- draft_reply (polite acknowledgement written strictly in ${replyLanguageName})`,
        },
        {
          role: "user",
          content: `Council: ${council || "Santa Lucija"}\nChannel: ${channel}\nMessage: ${message}`,
        },
      ],
    });

    aiTriage = JSON.parse(completion.choices[0].message.content);
  } catch (err) {
    aiStatus = `pending_ai (${err.message})`;
  }

	if (aiTriage)
		aiTriage.language = langDetection.language;

	const resolvedCouncil = council || "Santa Lucija";

	const newCase = {
		id: generateCaseId({ council: resolvedCouncil, channel }),
		council: resolvedCouncil,
		channel,
		citizen_name: citizen_name || "Anonymous",
		contact: contact || "Not provided",
		message: message.trim(),
		language: langDetection.language,
		language_detection: langDetection,
		external_ref,
		status: "New",
		assigned_to: null,
		human_overridden: false,
		ai_status: aiStatus,
		ai_triage: aiTriage,
		created_at: new Date().toISOString(),
		updated_at: new Date().toISOString(),
	};

  cases.unshift(newCase);
  return newCase;
}

export function getCaseById(id) {
  return cases.find((c) => c.id === id.toUpperCase()) || null;
}
