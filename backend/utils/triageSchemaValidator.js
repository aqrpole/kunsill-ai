import {
  allowedCategories,
  allowedPriorities,
  caseStatuses,
  intentTypes,
} from "./triageConstant.js";
import { triageConfig } from "../config/triageConfig.js";
import { logStageInput, logStageOutput } from "./stageLogger.js";

function clampConfidence(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return 0;
  return Math.min(1, Math.max(0, Number(num.toFixed(3))));
}

export function validateAndRouteTriage({
  rawTriage,
  hasGroundedContext,
  duplicateMatch,
}) {
  logStageInput("triageSchemaValidator.validateAndRouteTriage", {
    rawTriage,
    hasGroundedContext,
    duplicateId: duplicateMatch?.id || null,
  });

  const intentType =
    rawTriage?.intentType === intentTypes.FAQ
      ? intentTypes.FAQ
      : intentTypes.SERVICE_REQUEST;

  const category = allowedCategories.includes(rawTriage?.category)
    ? rawTriage.category
    : "GENERAL_INQUIRY";

  const priority = allowedPriorities.includes(rawTriage?.priority)
    ? rawTriage.priority
    : "MEDIUM";

  const confidence = clampConfidence(rawTriage?.confidence);
  const externalDependency =
    typeof rawTriage?.externalDependency === "string" &&
    rawTriage.externalDependency.trim()
      ? rawTriage.externalDependency.trim()
      : null;

  const summary =
    typeof rawTriage?.summary === "string" && rawTriage.summary.trim()
      ? rawTriage.summary.trim()
      : "Requires staff review.";

  const replyMessage =
    typeof rawTriage?.replyMessage === "string" && rawTriage.replyMessage.trim()
      ? rawTriage.replyMessage.trim()
      : "Your request has been forwarded to council staff for review.";

  const citedSources = Array.isArray(rawTriage?.citedSources)
    ? rawTriage.citedSources.map(String)
    : [];

  const canAutoSolve =
    intentType === intentTypes.FAQ &&
    hasGroundedContext &&
    !duplicateMatch &&
    confidence >= triageConfig.faqConfidenceThreshold;

  const nextStatus = canAutoSolve
    ? caseStatuses.AI_SOLUTION
    : caseStatuses.PENDING_REVIEW;

  const validated = {
    intentType,
    category,
    priority,
    confidence,
    externalDependency,
    summary,
    replyMessage,
    citedSources,
    nextStatus,
    routingReason: canAutoSolve
      ? "Grounded FAQ met confidence threshold"
      : "Routed to staff review (service request, duplicate, or low confidence)",
  };

  logStageOutput("triageSchemaValidator.validateAndRouteTriage", validated);
  return validated;
}
