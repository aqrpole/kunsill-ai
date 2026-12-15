import { withTransaction } from "../config/dbConfig.js";
import { addHistoryEntry } from "./caseHistory.js";
import { triageConfig }    from "../config/triageConfig.js";
import { caseStatuses }    from "../utils/triageConstant.js";
import { logStageInput, logStageOutput } from "../utils/stageLogger.js";

export async function claimNextPendingCase (workerId) {
  const leaseMinutes = triageConfig.leaseTimeoutMinutes;
  const maxRetries   = triageConfig.maxRetries;

  const claimed = await withTransaction(async (client) => {
    const selectSql = `
      SELECT *
      FROM cases
      WHERE status = 'NEW'
         OR (status = 'AI_PENDING' AND updated_at < NOW() - ($1 * INTERVAL '1 minute'))
      ORDER BY created_at ASC
      LIMIT 1
      FOR UPDATE SKIP LOCKED
    `;
    const { rows } = await client.query(selectSql, [leaseMinutes]);
    if (rows.length === 0) return null;

    const row = rows[0];
    const isReclaim = row.status === caseStatuses.AI_PENDING;
    const nextRetry = isReclaim ? row.retry_count + 1 : row.retry_count;

    if (nextRetry >= maxRetries) {
      await client.query(
        `UPDATE cases SET status = 'PENDING_REVIEW', retry_count = $2, updated_at = NOW() WHERE id = $1`,
        [row.id, nextRetry]
      );
      await addHistoryEntry(client, {
        caseId: row.id,
        fromStatus: row.status,
        toStatus: caseStatuses.PENDING_REVIEW,
        actorType: "SYSTEM",
        actorName: workerId,
        entryType: "STATUS_CHANGE",
        message: `AI worker exceeded max retries (${maxRetries}). Routed to human review.`,
      });
      return { exhaustedCaseId: row.id };
    }

    const updateSql = `
      UPDATE cases
      SET status = 'AI_PENDING', retry_count = $2, updated_at = NOW()
      WHERE id = $1
      RETURNING *
    `;
    const updated = await client.query(updateSql, [row.id, nextRetry]);
    return updated.rows[0];
  });

  if (claimed) {
    logStageInput("triageClaimModel.claimNextPendingCase", {
      workerId,
      leaseMinutes,
      maxRetries,
    });
    logStageOutput("triageClaimModel.claimNextPendingCase", {
      caseId: claimed.id || claimed.exhaustedCaseId,
      status: claimed.status || caseStatuses.PENDING_REVIEW,
      retryCount: claimed.retry_count ?? maxRetries,
    });
  }

  return claimed?.exhaustedCaseId ? null : claimed;
}

export async function releaseOrFailCase(caseRow, workerId, errorMessage) {
  logStageInput("triageClaimModel.releaseOrFailCase", {
    caseId: caseRow.id,
    workerId,
    errorMessage,
  });

  const nextRetry = (caseRow.retry_count || 0) + 1;
  const reachedMax = nextRetry >= triageConfig.maxRetries;
  const nextStatus = reachedMax ? caseStatuses.PENDING_REVIEW : caseStatuses.NEW;

  const result = await withTransaction(async (client) => {
    await client.query(
      `UPDATE cases SET status = $2, retry_count = $3, updated_at = NOW() WHERE id = $1`,
      [caseRow.id, nextStatus, nextRetry]
    );
    if (reachedMax) {
      await addHistoryEntry(client, {
        caseId: caseRow.id,
        fromStatus: caseStatuses.AI_PENDING,
        toStatus: caseStatuses.PENDING_REVIEW,
        actorType: "SYSTEM",
        actorName: workerId,
        entryType: "STATUS_CHANGE",
        message: `AI triage failed after ${nextRetry} attempts: ${errorMessage}`,
      });
    }
    return { caseId: caseRow.id, nextStatus, nextRetry };
  });

  logStageOutput("triageClaimModel.releaseOrFailCase", result);
  return result;
}
