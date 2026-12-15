import OpenAI                 from "openai";
import { triageConfig }       from "../config/triageConfig.js";
import { triageSystemPrompt } from "../utils/triageConstant.js";
import {
  logStageInput,
  logStageOutput,
  logStageError,
} from "../utils/stageLogger.js";

const AI_TIMEOUT_MS = Number (process.env.AI_INFERENCE_TIMEOUT_MS || 120000);

const chatClient = new OpenAI({
	baseURL   : triageConfig.aiBaseUrl,
	apiKey    : triageConfig.aiApiKey,
	timeout   : AI_TIMEOUT_MS,
	maxRetries: 0, // Critical: stops silent 10–30 min retry hangs on Ollama
});

function buildUserPrompt({ caseRow, councilFacts, ragHits, duplicateMatch }) {
  return JSON.stringify(
    {
      council: caseRow.council,
      councilCode: caseRow.council_code,
      language: caseRow.language,
      citizenMessage: caseRow.message,
      duplicateDetected: duplicateMatch || null,
      postgresCouncilFacts: councilFacts,
      pdfKnowledgeExcerpts: ragHits.map ((h) => ({
	      docTitle: h.docTitle, // for making ocntext space
	      content: (h.content || "").slice(0, 700), //same space making
      })),
    },
    //null,
    //2
  );
}

function buildMockTriageResponse({ caseRow, councilFacts, ragHits }) {
  const lower = (caseRow.message || "").toLowerCase();
  const isHoursOrWaste =
    lower.includes("hour") ||
    lower.includes("open") ||
    lower.includes("waste") ||
    lower.includes("ħin") ||
    lower.includes("skart");

  if (isHoursOrWaste && (councilFacts.length > 0 || ragHits.length > 0)) {
    const fact = councilFacts[0];
    return {
      intentType: "FAQ",
      category: lower.includes("waste") || lower.includes("skart")
        ? "WASTE_COLLECTION"
        : "GENERAL_INQUIRY",
      priority: "LOW",
      confidence: 0.92,
      externalDependency: null,
      summary: "Citizen asked for council hours/schedule; answered from Postgres facts.",
      replyMessage:
        caseRow.language === "mt"
          ? `Skont l-informazzjoni uffiċjali (${fact.title}): ${fact.details}`
          : `According to official council information (${fact.title}): ${fact.details}`,
      citedSources: [fact.title],
    };
  }

  return {
    intentType: "SERVICE_REQUEST",
    category: lower.includes("light") || lower.includes("bozza")
      ? "STREET_LIGHTING"
      : "OTHER",
    priority: "MEDIUM",
    confidence: 0.85,
    externalDependency:
      lower.includes("light") || lower.includes("bozza") ? "Enemalta" : null,
    summary: "Physical issue reported by resident; requires council staff action.",
    replyMessage:
      caseRow.language === "mt"
        ? "It-talba tiegħek ġiet mgħoddija lill-istaff tal-Kunsill Lokali għall-azzjoni."
        : "Your service request has been routed to Local Council staff for action.",
    citedSources: [],
  };
}

export async function runAiTriageInference({
  caseRow,
  councilFacts,
  ragHits,
  duplicateMatch,
}) {
  const userPrompt = buildUserPrompt({
    caseRow,
    councilFacts,
    ragHits,
    duplicateMatch,
  });

  logStageInput("aiInferenceService.runAiTriageInference", {
    caseId: caseRow.id,
    model: triageConfig.aiChatModel,
    mockMode: triageConfig.aiMockMode,
    factsCount: councilFacts.length,
    ragHitsCount: ragHits.length,
    duplicateId: duplicateMatch?.id || null,
  });

  if (triageConfig.aiMockMode) {
    const mockJson = buildMockTriageResponse({ caseRow, councilFacts, ragHits });
    logStageOutput("aiInferenceService.runAiTriageInference", mockJson);
    return mockJson;
  }

	const startedAt = Date.now();
	try {
		const completion = await chatClient.chat.completions.create({
			model: triageConfig.aiChatModel,
			temperature: 0.1,
			max_tokens: 250, //350,
			response_format: { type: "json_object" },
			messages: [
				{ role: "system", content: triageSystemPrompt },
				{ role: "user", content: userPrompt },
			],
		});
		const rawText = completion.choices?.[0]?.message?.content;
		if (!rawText) throw new Error ("LLM returned empty content");

		console.log (`[aiInferenceService] OK in ${Date.now() - startedAt}ms`);

		const parsed = JSON.parse(rawText);
		logStageOutput("aiInferenceService.runAiTriageInference", parsed);
		return parsed;
	} catch (err) {
		logStageError("aiInferenceService.runAiTriageInference", err);
		const isTimeout =
			err.name === "APIConnectionTimeoutError" ||
			err.code === "ETIMEDOUT" ||
			/timed out/i.test(err.message || "");
		err.statusCode = isTimeout ? 504 : 502;
		const elapsed = Date.now() - startedAt;
		console.log ("ai Inference.js -> elapsed time = ", elapsed);
		throw err;
	}
}
