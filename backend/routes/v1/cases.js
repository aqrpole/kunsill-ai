import { Router } from "express";
import { listCases, getCaseById, updateCase } from "../../services/caseService.js";
import { verifyCaseId } from "../../utils/idGenerator.js";

const router = Router();

// GET /api/v1/cases?council=Swieqi&channel=whatsapp&status=New
router.get("/", (req, res) => {
  const results = listCases(req.query);
  res.json({ count: results.length, cases: results });
});

// GET /api/v1/cases/:id - validates check digit first, then returns the case
router.get("/:id", (req, res) => {
  const caseId = req.params.id.toUpperCase();

  if (!verifyCaseId(caseId)) {
    return res.status(400).json({
      error: `Invalid Case ID "${caseId}". Check digit mismatch — please verify the reference number for typos.`,
    });
  }

  const found = getCaseById(caseId);
  if (!found) {
    return res.status(404).json({ error: `Case ${caseId} not found.` });
  }

  res.json({ case: found });
});

// PATCH /api/v1/cases/:id - Human override for category, priority, status, assignee, or reply
router.patch("/:id", (req, res) => {
  const updated = updateCase(req.params.id, {
    ...req.body,
    human_overridden: true,
  });

  if (!updated) {
    return res.status(404).json({ error: `Case ${req.params.id} not found` });
  }

  res.json({ message: "Case updated", case: updated });
});

export default router;
