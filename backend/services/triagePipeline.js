import { generateCaseEmbedding }         from "./caseEmbedding.js";
import { fetchRagKnowledge }             from "./knowledgeClient.js";
import { runAiTriageInference }          from "./aiInference.js";
import { findDuplicateCase }             from "../models/duplicate.js";
import { fetchActiveCouncilFacts }       from "../models/councilFacts.js";
import { validateAndRouteTriage }        from "../utils/triageSchemaValidator.js";
import { logStageInput, logStageOutput } from "../utils/stageLogger.js";

export async function runTriagePipeline(caseRow) {
  const startedAt = Date.now();
  logStageInput("triagePipelineService.runTriagePipeline", {
    caseId: caseRow.id,
    councilCode: caseRow.council_code,
    language: caseRow.language,
    message: caseRow.message,
  });

  // Stage 1: Embed citizen message (used for Postgres pgvector duplicate detection)
  const embedding = await generateCaseEmbedding(caseRow.message);

  // Stage 2, 3, 4 in parallel: Duplicates + Fast Postgres Facts + kunsill-knowledge RAG
  const [duplicateResult, councilFacts, ragResult] = await Promise.all([
    findDuplicateCase({
      caseId: caseRow.id,
      councilCode: caseRow.council_code,
      embedding,
    }),
    fetchActiveCouncilFacts(caseRow.council_code),
    fetchRagKnowledge({
      query: caseRow.message,
      councilCode: caseRow.council_code,
    }),
  ]);

  // Stage 5: Grounded AI inference
  const rawTriage = await runAiTriageInference({
    caseRow,
    councilFacts,
    ragHits: ragResult.results,
    duplicateMatch: duplicateResult.matchedParent,
  });

  // Stage 6: Deterministic schema validation & routing
  const hasGroundedContext =
    councilFacts.length > 0 || ragResult.results.length > 0;

  const triage = validateAndRouteTriage({
    rawTriage,
    hasGroundedContext,
    duplicateMatch: duplicateResult.matchedParent,
  });

  const pipelineOutput = {
    caseId: caseRow.id,
    durationMs: Date.now() - startedAt,
    embedding,
    duplicate: duplicateResult,
    councilFacts,
    rag: ragResult,
    triage,
  };

  logStageOutput("triagePipelineService.runTriagePipeline", {
    caseId: pipelineOutput.caseId,
    durationMs: pipelineOutput.durationMs,
    nextStatus: triage.nextStatus,
    duplicateOf: duplicateResult.matchedParent?.id || null,
    factsUsed: councilFacts.length,
    ragHitsUsed: ragResult.results.length,
  });

  return pipelineOutput;
}
