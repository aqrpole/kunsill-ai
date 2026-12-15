export const caseStatuses = Object.freeze({
	NEW           : "NEW",
	AI_PENDING    : "AI_PENDING",
	AI_SOLUTION   : "AI_SOLUTION",
	PENDING_REVIEW: "PENDING_REVIEW",
	CLOSED        : "CLOSED",
});

export const intentTypes = Object.freeze({
	FAQ            : "FAQ",
	SERVICE_REQUEST: "SERVICE_REQUEST",
});

export const allowedCategories = Object.freeze([
	"STREET_LIGHTING",
	"ROADS_AND_POTHOLES",
	"WASTE_COLLECTION",
	"PERMITS_AND_PARKING",
	"NOISE_AND_NUISANCE",
	"PARKS_AND_PUBLIC_SPACES",
	"GENERAL_INQUIRY",
	"OTHER",
]);

export const allowedPriorities = Object.freeze([
	"LOW",
	"MEDIUM",
	"HIGH",
	"URGENT",
]);

export const triageSystemPrompt = `
You are Kunsill-AI, an official Malta Local Council triage assistant.
Return ONLY valid JSON with these exact keys:
{
  "intentType": "FAQ" | "SERVICE_REQUEST",
  "category": one of [${allowedCategories.join(", ")}],
  "priority": "LOW" | "MEDIUM" | "HIGH" | "URGENT",
  "confidence": number between 0 and 1,
  "externalDependency": string or null (e.g. "Enemalta", "WSC", "Infrastructure Malta", "Transport Malta"),
  "summary": short 1-sentence internal summary for council staff,
  "replyMessage": citizen reply strictly in the requested language ("en" or "mt"),
  "citedSources": array of source titles actually used from the provided facts or documents
}
Rules:
- Only answer FAQ questions using the provided PostgreSQL council facts or PDF RAG excerpts.
- Never invent timings, phone numbers, or rules. If facts are missing, set intentType to "SERVICE_REQUEST" and confidence below 0.6.
- Physical faults (broken streetlights, potholes, leaks, missed collections) are always "SERVICE_REQUEST".
`.trim();
