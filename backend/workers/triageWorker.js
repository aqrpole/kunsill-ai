import os                    from "os";
import { dbPool }            from "../config/dbConfig.js";
import { triageConfig }      from "../config/triageConfig.js";
import {
  claimNextPendingCase,
  releaseOrFailCase,
} from "../models/triageClaim.js";
import { saveTriageOutcome } from "../models/triageResult.js";
import { runTriagePipeline } from "../services/triagePipeline.js";
import { logStageError }     from "../utils/stageLogger.js";

const workerId = `triageWorker-${os.hostname()}-${process.pid}`;
let isShuttingDown = false;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function processSingleJob() {
  const claimedCase = await claimNextPendingCase(workerId);
  if (!claimedCase) return false;

  try {
    const result = await runTriagePipeline(claimedCase);
    await saveTriageOutcome({
      caseRow: claimedCase,
      embedding: result.embedding,
      duplicateMatch: result.duplicate.matchedParent,
      ragHits: result.rag.results,
      triage: result.triage,
    });
  } catch (err) {
    logStageError("triageWorker.processSingleJob", err);
    await releaseOrFailCase(claimedCase, workerId, err.message);
  }

  return true;
}

async function startWorkerLoop() {
  console.log(
    `[${workerId}] Started (poll=${triageConfig.workerPollMs}ms, mockMode=${triageConfig.aiMockMode})`
  );

  while (!isShuttingDown) {
    try {
      const processed = await processSingleJob();
      if (!processed) {
        await sleep(triageConfig.workerPollMs);
      }
    } catch (err) {
      logStageError("triageWorker.loop", err);
      await sleep(triageConfig.workerPollMs);
    }
  }

  await dbPool.end();
  console.log(`[${workerId}] Graceful shutdown complete.`);
  process.exit(0);
}

function requestShutdown(signal) {
  console.log(`\n[${workerId}] Received ${signal}. Finishing current job...`);
  isShuttingDown = true;
}

process.on("SIGINT", () => requestShutdown("SIGINT"));
process.on("SIGTERM", () => requestShutdown("SIGTERM"));

startWorkerLoop();
