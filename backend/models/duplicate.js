/* duplicate detection for cases/msgs of citizens
 */
import { runQuery }                      from "../config/dbConfig.js";
import { triageConfig }                  from "../config/triageConfig.js";
import { logStageInput, logStageOutput } from "../utils/stageLogger.js";

export function toPgVectorLiteral(embedding) {
  if (!Array.isArray(embedding) || embedding.length === 0) return null;
  return `[${embedding.join(",")}]`;
}

export async function findDuplicateCase({
  caseId,
  councilCode,
  embedding,
  lookbackDays = triageConfig.duplicateLookbackDays,
  threshold = triageConfig.duplicateThreshold,
}) {
  logStageInput("duplicateModel.findDuplicateCase", {
    caseId,
    councilCode,
    lookbackDays,
    threshold,
    embedding,
  });

  const vectorLiteral = toPgVectorLiteral(embedding);
  if (!vectorLiteral) {
    const empty = { matchedParent: null, candidates: [] };
    logStageOutput("duplicateModel.findDuplicateCase", empty);
    return empty;
  }

  const sql = `
    SELECT
      id,
      status,
      category,
      message,
      created_at,
      ROUND((1 - (embedding <=> $4::vector))::numeric, 4) AS similarity
    FROM cases
    WHERE id <> $1
      AND council_code = $2
      AND parent_case_id IS NULL
      AND status <> 'CLOSED'
      AND embedding IS NOT NULL
      AND created_at >= NOW() - ($3 * INTERVAL '1 day')
    ORDER BY embedding <=> $4::vector ASC
    LIMIT 3
  `;

  const { rows } = await runQuery(sql, [
    caseId || "__DRY_RUN__",
    councilCode,
    lookbackDays,
    vectorLiteral,
  ]);

  const candidates = rows.map((r) => ({
    id: r.id,
    status: r.status,
    category: r.category,
    similarity: Number(r.similarity),
    messagePreview: (r.message || "").slice(0, 120),
  }));

  const top = candidates[0] || null;
  const matchedParent = top && top.similarity >= threshold ? top : null;
  const output = { matchedParent, candidates };

  logStageOutput("duplicateModel.findDuplicateCase", output);
  return output;
}
