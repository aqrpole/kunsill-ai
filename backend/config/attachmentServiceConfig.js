/**
 * Input: Existing backend `.env` variables (`KNOWLEDGE_API_URL`, `KNOWLEDGE_TIMEOUT_MS`, optional overrides).
 * Processing: Resolves the attachment upload URL, isolated container name, timeout, and optional
 *             service auth header so production endpoint swaps happen solely in `.env`.
 * Output: Config getter helpers consumed by `services/attachmentStorageService.js`.
 */
import { attachmentServiceDefaults } from "../utils/intakeConstants.js";

// Returns the private citizen container name (isolated from kunsill-knowledge's council-pdfs)
export function getAttachmentContainerName() {
  return (
    process.env.AZURE_ATTACHMENTS_CONTAINER || attachmentServiceDefaults.defaultContainerName
  ).trim();
}

// Builds the attachment upload endpoint directly from existing KNOWLEDGE_API_URL
export function getAttachmentUploadEndpoint() {
  const baseUrl = String(process.env.KNOWLEDGE_API_URL || "").trim().replace(/\/+$/, "");
  if (!baseUrl) return null;

  const rawPath = String(
    process.env.ATTACHMENT_UPLOAD_PATH || attachmentServiceDefaults.defaultUploadPath
  ).trim();
  const normalizedPath = rawPath.startsWith("/") ? rawPath : `/${rawPath}`;
  return `${baseUrl}${normalizedPath}`;
}

// Builds optional service-to-service auth headers when configured in production `.env`
export function getAttachmentServiceHeaders() {
  const apiKey = String(process.env.ATTACHMENT_SERVICE_API_KEY || "").trim();
  // Security: transmits API key via header rather than URL query params so it never leaks in logs
  return apiKey ? { "x-api-key": apiKey } : {};
}

// Reads existing KNOWLEDGE_TIMEOUT_MS cleanly (parseInt safely ignores any inline comment text)
export function getAttachmentRequestTimeoutMs() {
  const parsed = Number.parseInt(process.env.KNOWLEDGE_TIMEOUT_MS, 10);
  return Number.isInteger(parsed) && parsed > 0
    ? parsed
    : attachmentServiceDefaults.defaultTimeoutMs;
}
