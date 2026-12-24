/* same as check status
 * but for authenticated people
 * to see hisory
 */
const dummyCaseHistory = {
  id: "SLU-WB-2612150915-01K",
  council: "Santa Lucija",
  channel: "web",
  status: "CLOSED",
  sentiment: "NEGATIVE",
  category: "STREET_LIGHTING",
  priority: "HIGH",
  language: "EN",
  createdAt: "2026-12-15 09:15",
  citizenName: "Mario Borg",
  contact: "+356 7922 4434 • mario.borg@maltamail.mt",
  location: "Triq il-Knisja, Santa Lucija",
  message:
    "Two street lamps outside house #14 have been out since Sunday evening. Very dark near the pedestrian crossing.",
  duplicateCount: 2,
  duplicateParentId: "SLU-WB-2612141840-04C",
  externalDependency: "Enemalta (8007 2224)",
  aiTitle: "Kunsill AI — Grounded Triage & Duplicate Detection",
  aiSummary:
    "Street lighting outage on Triq il-Knisja matched 2 prior resident reports; flagged HIGH priority with Enemalta dependency.",
  aiReply:
    "Thank you for reporting the outage on Triq il-Knisja. Street lighting faults are dispatched by Enemalta (8007 2224). Your ticket has been linked to our active area report.",
  citedSources: [
    "Enemalta Street Lighting & Power Faults",
    "Santa Lucija Escalation SOP v2",
  ],
	attachments: [
		{ id: "att-h1", type: "photo", shortLabel: "Photo (lamp.jpg)", fileName: "lamp.jpg", blobName: "slu/2026/12/SLU-WB-2612150915-01K/att-h1.jpg" },
		{ id: "att-h2", type: "voice", shortLabel: "Voice (0:18)", fileName: "voice-note.ogg", blobName: "slu/2026/12/SLU-WB-2612150915-01K/att-h2.ogg" },
		{ id: "att-h3", type: "location", shortLabel: "Location Pin", label: "Triq il-Knisja #14, Santa Lucija", lat: 35.8626, lng: 14.5074, blobName: "slu/2026/12/SLU-WB-2612150915-01K/loc.json" },
	],
  history: [
    {
      stepId: 1,
      status: "NEW",
      timestamp: "2026-12-15 09:15",
      actor: "Mario Borg (Citizen • Web Form)",
      title: "Ticket Submitted",
      note: "Case created via bilingual public web portal in English.",
    },
    {
      stepId: 2,
      status: "AI_PENDING",
      timestamp: "2026-12-15 09:15",
      actor: "Ingestion Queue",
      title: "Queued for Local AI Triage",
      note: "Embedding job scheduled on pgvector worker.",
    },
    {
      stepId: 3,
      status: "AI_SOLUTION",
      timestamp: "2026-12-15 09:16",
      actor: "Kunsill AI (Ollama + pgvector)",
      title: "AI Solution & Citations Ready",
      note: "Matched 2 similar cases (0.91 similarity). Linked to parent SLU-WB-2612141840-04C and drafted Enemalta-cited response.",
    },
    {
      stepId: 4,
      status: "IN_PROGRESS",
      timestamp: "2026-12-15 10:05",
      actor: "Elena Vella (Council Officer)",
      title: "Staff Review & Enemalta Dispatch",
      note: "Verified AI draft and logged Enemalta fault ticket #ENM-4412 covering all 3 linked resident reports.",
    },
    {
      stepId: 5,
      status: "ESCALATE",
      timestamp: "2026-12-16 09:20",
      actor: "Elena Vella (Council Officer)",
      title: "Escalated for Urgent SLA Follow-up",
      note: "Lights still out past 24 hours; escalated to Executive Secretary and Enemalta area supervisor.",
    },
    {
      stepId: 6,
      status: "RESOLVED",
      timestamp: "2026-12-17 14:30",
      actor: "Enemalta & Council Officer",
      title: "Fault Repaired",
      note: "Enemalta replaced lamp ballast on Triq il-Knisja and confirmed street lights operational.",
    },
    {
      stepId: 7,
      status: "CLOSED",
      timestamp: "2026-12-18 09:00",
      actor: "Elena Vella (Council Officer)",
      title: "Case Confirmed & Closed",
      note: "Citizen notified with final update and case permanently archived.",
    },
  ],
};

export async function fetchCaseHistory(ticketId) {
  const cleanId = ticketId.trim().toUpperCase();

  /* === SWITCH TO LIVE SQL API LATER: uncomment below and delete the dummy block ===
  const res = await fetch(`/api/v1/cases/${encodeURIComponent(cleanId)}/history`, {
    credentials: "include",
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Ticket ID not found");
  return data.case || data;
  ================================================================================= */

  await new Promise((resolve) => setTimeout(resolve, 300));
  return { ...dummyCaseHistory, id: cleanId || dummyCaseHistory.id };
}
