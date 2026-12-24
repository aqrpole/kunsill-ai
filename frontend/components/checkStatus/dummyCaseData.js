export function maskPersonalInfo(value = "") {
  if (!value) return "****";
  if (value.includes("@")) {
    const [name, domain] = value.split("@");
    return `${name.slice(0, 2)}****@${domain}`;
  }
  return value.length <= 4
    ? "****"
    : `${value.slice(0, 2)}${"*".repeat(Math.min(value.length - 4, 6))}${value.slice(-2)}`;
}

const dummyFirstResolvedCase = {
  id: "SLU-WB-2612150915-01A",
  council: "Santa Lucija",
  channel: "web",
  status: "RESOLVED",
  escalationCount: 0,
  sentiment: "POSITIVE",
  category: "WASTE_COLLECTION",
  priority: "LOW",
  createdAt: "2026-12-15 09:15",
  citizenName: "M**** B***",
  contact: "+356 79** **34",
  // Demo-only fields for local modal verification (verified server-side in prod)
  demoVerifyPhone: "+35679224434",
  demoVerifyEmail: "mario.borg@maltamail.mt",
  message: "Could you confirm organic waste collection days and replace our cracked white bin?",
  duplicateCount: 0,
  duplicateParentId: null,
  externalDependency: null,
  aiTitle: "Kunsill AI — Grounded Schedule Response",
  aiSummary: "Resident asked for Santa Lucija organic waste days and bin replacement.",
  aiReply: "Organic waste in Santa Lucija is collected Monday, Wednesday, and Friday before 07:00.",
  staffTitle: "Council Staff Confirmation",
  staffNote: "Approved and marked resolved. Replacement bin delivery scheduled for next collection round.",
};

const dummyRepeatResolvedCase = {
  id: "SLU-WB-2612151040-09Z",
  council: "Santa Lucija",
  channel: "walkin",
  status: "RESOLVED",
  escalationCount: 1,
  sentiment: "NEGATIVE",
  category: "STREET_LIGHTING",
  priority: "HIGH",
  createdAt: "2026-12-15 10:40",
  citizenName: "J**** C*****",
  contact: "jo****@maltamail.mt",
  demoVerifyPhone: "+35699112233",
  demoVerifyEmail: "john.camilleri@maltamail.mt",
  message: "Third night without street lights on Triq il-Knisja.",
  duplicateCount: 4,
  duplicateParentId: "SLU-WB-2612131820-02C",
  externalDependency: "Enemalta (8007 2224)",
  aiTitle: "Kunsill AI — External Agency Triage & Duplicate Flag",
  aiSummary: "Urgent street lighting outage matching 4 prior resident reports on Triq il-Knisja.",
  aiReply: "Street lighting faults are handled directly by Enemalta 24/7 on 8007 2224.",
  staffTitle: "Follow-up Review Update",
  staffNote: "Re-checked after your previous escalation. Enemalta ticket #ENM-4412 confirmed ballast repaired.",
};

export async function fetchCaseStatus(ticketId) {
  const cleanId = ticketId.trim().toUpperCase();

  /* === LIVE PUBLIC API (strips PII, excludes citedSources & raw attachments) ===
  const res = await fetch(`/api/v1/cases/${encodeURIComponent(cleanId)}`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Ticket ID not found");
  return data.case || data;
  ============================================================================== */

  await new Promise((resolve) => setTimeout(resolve, 350));
  const picked = cleanId.endsWith("2") || Math.random() < 0.5 ? dummyFirstResolvedCase : dummyRepeatResolvedCase;
  return { ...picked, id: cleanId || picked.id };
}

export async function submitCitizenEscalation({ ticketId, verificationInput, feedback, caseData }) {
  /* === LIVE ESCALATION API (backend verifies phone/email against ticket record) ===
  const res = await fetch(`/api/v1/cases/${encodeURIComponent(ticketId)}/escalate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ verificationInput, feedback }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Verification failed");
  return data;
  ================================================================================= */

  await new Promise((resolve) => setTimeout(resolve, 350));
  const cleaned = verificationInput.trim().toLowerCase().replace(/\s+/g, "");
  const phone = (caseData.demoVerifyPhone || "").toLowerCase();
  const email = (caseData.demoVerifyEmail || "").toLowerCase();
  const matches = cleaned === email || cleaned === phone || (cleaned.length >= 4 && phone.endsWith(cleaned));

  if (!matches) {
    throw new Error("Phone number or email does not match this ticket. (Demo: 4434 or mario.borg@maltamail.mt)");
  }
  return { ticketId, status: "ESCALATE", escalationCount: (caseData.escalationCount || 0) + 1 };
}
