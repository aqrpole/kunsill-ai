/* Attachment Service & Offline Demo Assets
 */

// Tiny inline demo assets so Photo & Voice previews work offline before Azurite/Blob is wired
export const demoPhotoSvg =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">
      <rect width="640" height="360" fill="#1e293b"/>
      <rect x="40" y="36" width="560" height="288" rx="12" fill="#334155"/>
      <circle cx="320" cy="145" r="34" fill="#f59e0b" opacity="0.85"/>
      <text x="320" y="232" text-anchor="middle" fill="#f8fafc" font-family="sans-serif" font-size="18" font-weight="bold">Citizen Photo Preview (Blob Demo)</text>
      <text x="320" y="258" text-anchor="middle" fill="#cbd5e1" font-family="sans-serif" font-size="13">case-attachments/slu/2026/12/...</text>
    </svg>`
  );

// Minimal valid 1-second silent WAV data URI for demo audio player
export const demoVoiceWav =
  "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";

export async function fetchAttachmentPreviewUrl(attachment) {
  /* === SWITCH TO LIVE BLOB SAS / PROXY API LATER ===
  const res = await fetch(
    `/api/v1/attachments/${encodeURIComponent(attachment.id)}/signed-url`,
    { credentials: "include" }
  );
  if (!res.ok) throw new Error("Unable to load attachment");
  const data = await res.json();
  return data.signedUrl;
  =================================================== */

  await new Promise((resolve) => setTimeout(resolve, 150));
  if (attachment.type === "photo") return attachment.url || demoPhotoSvg;
  if (attachment.type === "voice") return attachment.url || demoVoiceWav;
  return attachment.url || "";
}
