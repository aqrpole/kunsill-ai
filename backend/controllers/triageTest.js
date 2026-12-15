/* triageTestController.js a dry run for ai which
 * deosn't affect the DB
 */
import { findCaseById }       from "../models/case.js";
import { resolveCouncilCode } from "../models/counter.js";
import { detectLanguage }     from "../utils/languageDetector.js";
import { runTriagePipeline }  from "../services/triagePipeline.js";

export async function handleTriageDryRun(req, res, next) {
	const startedAt = Date.now();
  try {
    let targetCase = null;

    if (req.body.caseId) {
      targetCase = await findCaseById(req.body.caseId.toUpperCase());
      if (!targetCase) {
        return res.status(404).json({ error: "Case not found." });
      }
    } else {
      const message = (req.body.message || "").trim();
      if (!message) {
        return res.status(400).json({ error: "Provide either caseId or message." });
      }
      const council = req.body.council || "Santa Lucija";
      const langMeta = detectLanguage(message, { maxChars: 300 });
      targetCase = {
        id: "DRY-RUN-PREVIEW",
        council,
        council_code: resolveCouncilCode(council),
        language: langMeta.language,
        message,
      };
    }

    const result = await runTriagePipeline(targetCase);
    res.status(200).json({
      dryRun: true,
      dbModified: false,
      durationMs: result.durationMs,
      duplicate: result.duplicate,
      councilFactsCount: result.councilFacts.length,
      ragAvailable: result.rag.available,
      ragHits: result.rag.results,
      triage: result.triage,
      durationMs: Date.now() - startedAt,
    });
  } catch (err) {
	  const status = Number.isInteger(err.statusCode) ? err.statusCode : 500;
	  console.error(`[dryRunTriageController] FAILED (${status}):`, err.message);

	  return res.status (status).json({
		  error: err.message || "Dry-run triage failed",
		  stage: err.stage || "unknown",
		  durationMs: Date.now() - startedAt,
	  });
    //next(err);
  }
}
