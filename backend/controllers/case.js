import { withTransaction }           from "../config/dbConfig.js";
import { findCases, findCaseById,
	updateCaseById }             from "../models/case.js";
import {
	addHistoryEntry,
	findHistoryByCaseId,}        from "../models/caseHistory.js";
import { verifyCaseId }              from "../utils/idGenerator.js";

export async function listAllCases(req, res) {
  const cases = await findCases(req.query);
  res.status(200).json({ count: cases.length, cases });
}

export async function getCaseDetails(req, res) {
  const caseId = req.params.id.toUpperCase();
  if (!verifyCaseId(caseId)) {
    return res.status(400).json({
      error: `Invalid Case ID "${caseId}". Check digit mismatch.`,
    });
  }

  const found = await findCaseById(caseId);
  if (!found) {
    return res.status(404).json({ error: `Case ${caseId} not found.` });
  }

  const history = await findHistoryByCaseId(caseId);
  res.status(200).json({ case: found, history });
}

export async function updateCaseWithHistory(req, res) {
  const caseId = req.params.id.toUpperCase();
  const existing = await findCaseById(caseId);
  if (!existing) {
    return res.status(404).json({ error: `Case ${caseId} not found.` });
  }

  const nextStatus = (req.body.status || existing.status).toUpperCase();
  const updated = await withTransaction(async (client) => {
    const saved = await updateCaseById(client, caseId, {
      status: nextStatus,
      category: req.body.category,
      priority: req.body.priority,
      externalDependency: req.body.externalDependency,
      assignedTo: req.body.assignedTo,
      humanOverridden: req.body.humanOverridden ?? true,
    });

    const historyRow = await addHistoryEntry(client, {
      caseId,
      fromStatus: existing.status,
      toStatus: nextStatus,
      actorType: req.body.actorType || "STAFF",
      actorId: req.body.actorId || null,
      actorName: req.body.actorName || "Council Staff",
      entryType: req.body.entryType || "STATUS_CHANGE",
      message: req.body.message || null,
    });

    return { case: saved, historyEntry: historyRow };
  });

  res.status(200).json({ message: "Case updated", ...updated });
}
