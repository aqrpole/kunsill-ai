import { triageConfig } from "../config/triageConfig.js";
import {
  logStageInput,
  logStageOutput,
  logStageError,
} from "../utils/stageLogger.js";

const KNOWLEDGE_TIMEOUT_MS = Number (process.env.KNOWLEDGE_TIMEOUT_MS || 30000);

export async function fetchRagKnowledge({
  query,
  councilCode,
  top = 2, //4, to get space in context
  mode = "hybrid",
}) {
  const params = new URLSearchParams({
    q: query,
    councilCode,
    top: String(top),
    mode,
  });
  const url = `${triageConfig.knowledgeApiUrl}/api/v1/search?${params}`;

  logStageInput("knowledgeClientService.fetchRagKnowledge", {
    url,
    councilCode,
    mode,
    top,
  });

  try {
    const res = await fetch(url, { signal: AbortSignal.timeout (KNOWLEDGE_TIMEOUT_MS) });
    if (!res.ok) {
      const errText = await res.text();
      /*const fallback = {
        available: false,
        warning: `Knowledge API HTTP ${res.status}: ${errText.slice(0, 120)}`,
        results: [],
      };*/
      logStageOutput("knowledgeClientService.fetchRagKnowledge", fallback);
	    throw new Error (`Knowledge API HTTP ${res.status}: ${errText.slice (0, 150)}`);
      //return fallback;
    }

    const data = await res.json();
    const hits = (data.results || []).map((item) => ({
      docTitle: item.docTitle || item.fileName,
      councilCode: item.councilCode,
      score: item.score,
      content: item.content,
    }));

    const output = { available: true, count: hits.length, results: hits };
    logStageOutput("knowledgeClientService.fetchRagKnowledge", output);
    return output;
  } catch (err) {
    logStageError("knowledgeClientService.fetchRagKnowledge", err);
    return {
      available: false,
      warning: `Knowledge service unreachable (${err.message}). Continuing with Postgres facts only.`,
      results: [],
    };
  }
}
