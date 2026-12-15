import { withTransaction }               from "../config/dbConfig.js";
import { addHistoryEntry }               from "./caseHistory.js";
import { toPgVectorLiteral }             from "./duplicate.js";
import { caseStatuses }                  from "../utils/triageConstant.js";
import { logStageInput, logStageOutput } from "../utils/stageLogger.js";

export async function saveTriageOutcome({
  caseRow,
  embedding,
  duplicateMatch,
  ragHits,
  triage,
}) {
  logStageInput("triageResultModel.saveTriageOutcome", {
    caseId: caseRow.id,
    nextStatus: triage.nextStatus,
    category: triage.category,
    priority: triage.priority,
    duplicateOf: duplicateMatch?.id || null,
    ragHitCount: ragHits.length,
  });

  const vectorLiteral = toPgVectorLiteral(embedding);
  const entryType =
    triage.nextStatus === caseStatuses.AI_SOLUTION
      ? "AI_SOLUTION"
      : "STATUS_CHANGE";

  const saved = await withTransaction(async (client) => {
    const updateSql = `
      UPDATE cases
      SET status = $2,
          category = $3,
          priority = $4,
          external_dependency = $5,
          ai_summary = $6,
          parent_case_id = COALESCE($7, parent_case_id),
          embedding = COALESCE($8::vector, embedding),
          updated_at = NOW()
      WHERE id = $1
      RETURNING id, status, category, priority, external_dependency, ai_summary, parent_case_id
    `;

    const { rows } = await client.query(updateSql, [
      caseRow.id,
      triage.nextStatus,
      triage.category,
      triage.priority,
      triage.externalDependency,
      triage.summary,
      duplicateMatch?.id || null,
      vectorLiteral,
    ]);

    const historyRow = await addHistoryEntry(client, {
      caseId: caseRow.id,
      fromStatus: caseStatuses.AI_PENDING,
      toStatus: triage.nextStatus,
      actorType: "AI",
      actorName: "Kunsill AI Triage",
      entryType,
      message: triage.replyMessage,
      metadata: {
        intentType: triage.intentType,
        confidence: triage.confidence,
        routingReason: triage.routingReason,
        duplicateOf: duplicateMatch?.id || null,
        citedSources: triage.citedSources,
      },
    });

    return { case: rows[0], historyId: historyRow.id, entryType };
  });

  logStageOutput("triageResultModel.saveTriageOutcome", saved);
  return saved;
}
