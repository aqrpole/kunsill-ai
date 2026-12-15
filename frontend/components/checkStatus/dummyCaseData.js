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

const dummyPositiveCase = {
  id: "SLU-WB-2612150915-01A",
  council: "Santa Lucija",
  channel: "web",
  status: "RESOLVED",
  sentiment: "POSITIVE",
  category: "WASTE_COLLECTION",
  priority: "LOW",
  language: "EN",
  createdAt: "2026-12-15 09:15",
  citizenName: "M**** B***",
  contact: "+356 79** **34",
  message: "Thank you for the quick bin replacement last week! Could you confirm organic waste collection days?",
  duplicateCount: 0,
  duplicateParentId: null,
  externalDependency: null,
  aiTitle: "Kunsill AI — Grounded Schedule Response",
  aiSummary: "Resident thanked council and asked for Santa Lucija organic waste collection days.",
  aiReply: "Organic waste in Santa Lucija is collected every Monday, Wednesday, and Friday morning. Please place the white bag outside before 07:00.",
  citedSources: ["Santa Lucija Door-to-Door Waste Collection"],
  staffTitle: "Council Staff Confirmation",
  staffNote: "Approved and closed. Happy to help — let us know if you need bulky refuse booking.",
};

const dummyNegativeCase = {
  id: "SLU-WB-2612151040-09Z",
  council: "Santa Lucija",
  channel: "walkin",
  status: "REJECTED",
  sentiment: "NEGATIVE",
  category: "STREET_LIGHTING",
  priority: "HIGH",
  language: "EN",
  createdAt: "2026-12-15 10:40",
  citizenName: "J**** C*****",
  contact: "jo****@maltamail.mt",
  message: "Third night without street lights on Triq il-Knisja. Completely dark and unsafe, nothing is being done!",
  duplicateCount: 4,
  duplicateParentId: "SLU-WB-2612131820-02C",
  externalDependency: "Enemalta (8007 2224)",
  aiTitle: "Kunsill AI — External Agency Triage & Duplicate Flag",
  aiSummary: "Urgent street lighting outage matching 4 prior resident reports on Triq il-Knisja; requires Enemalta dispatch.",
  aiReply: "We sincerely apologize for the delay. Street lighting faults are handled directly by Enemalta 24/7 on 8007 2224. Your report has been linked to the active area outage ticket.",
  citedSources: ["Enemalta Street Lighting & Power Faults"],
  staffTitle: "Staff Rejection / Redirect Notice",
  staffNote: "Case rejected at council level (out of council jurisdiction & duplicate of SLU-WB-2612131820-02C). Escalated to Enemalta fault reference #ENM-4412.",
};

export async function fetchCaseStatus(ticketId) {
  const cleanId = ticketId.trim().toUpperCase();

  /* === SWITCH TO LIVE API LATER: uncomment below and delete the dummy block ===
  const res = await fetch(`/api/v1/cases/${encodeURIComponent(cleanId)}`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Ticket ID not found");
  const c = data.case || data;
  return { ...c, citizenName: maskPersonalInfo(c.citizen_name), contact: maskPersonalInfo(c.contact) };
  ============================================================================= */

  await new Promise((resolve) => setTimeout(resolve, 350));
  const randomDummy = Math.random() < 0.5 ? dummyPositiveCase : dummyNegativeCase;
  return { ...randomDummy, id: cleanId || randomDummy.id };
}
