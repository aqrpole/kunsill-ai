import { runQuery }                      from "../config/dbConfig.js";
import { logStageInput, logStageOutput } from "../utils/stageLogger.js";

export async function fetchActiveCouncilFacts(councilCode) {
  logStageInput("councilFactsModel.fetchActiveCouncilFacts", { councilCode });

  const sql = `
    SELECT id, council_code, fact_type, title, details, valid_from, valid_to
    FROM council_facts
    WHERE is_active = TRUE
      AND (council_code = $1 OR council_code IS NULL)
      AND (valid_from IS NULL OR valid_from <= CURRENT_DATE)
      AND (valid_to IS NULL OR valid_to >= CURRENT_DATE)
    ORDER BY council_code NULLS LAST, fact_type ASC
  `;

  const { rows } = await runQuery(sql, [councilCode]);

  const facts = rows.map((r) => ({
    id: r.id,
    scope: r.council_code || "NATIONAL",
    factType: r.fact_type,
    title: r.title,
    details: r.details,
  }));

  logStageOutput("councilFactsModel.fetchActiveCouncilFacts", {
    count: facts.length,
    facts,
  });

  return facts;
}
