const COUNCIL_CODES = {
  "Santa Lucija": "SLU",
  Dingli: "DIN",
  Swieqi: "SWQ",
  Fgura: "FGR",
};

const CHANNEL_CODES = {
  web: "WB",
  walkin: "WI",
  phone: "PH",
  whatsapp: "WA",
  messenger: "MS",
  email: "EM",
};

// 31 human-safe characters (prime length; excludes 0, O, 1, I, L)
const CHECK_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

// Temporary in-memory daily counter per council (key: "SLU-261210" -> count)
// Swap by passing `dailySeq` from PostgreSQL later
const dailyCounters = new Map();

function getMaltaDateParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Malta",
    year: "2-digit",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return {
    dateKey: `${map.year}${map.month}${map.day}`,
    timestamp: `${map.year}${map.month}${map.day}${map.hour}${map.minute}`,
  };
}

function encodeDailyCounter(seq) {
  if (!Number.isInteger(seq) || seq < 1) {
    throw new Error("dailySeq must be a positive integer.");
  }
  // 01..99 for standard daily volume
  if (seq <= 99) return String(seq).padStart(2, "0");

  // Overflow beyond 99/day: A0..Z9 (safe letters, up to 329/day in 2 chars)
  const safeLetters = "ABCDEFGHJKMNPQRSTUVWXYZ";
  const offset = seq - 100;
  const letterIndex = Math.floor(offset / 10);
  if (letterIndex < safeLetters.length) {
    return `${safeLetters[letterIndex]}${offset % 10}`;
  }
  return seq.toString(36).toUpperCase();
}

function computeCheckDigit(payloadWithoutCheck) {
  const clean = payloadWithoutCheck.replace(/-/g, "").toUpperCase();
  let sum = 0;
  for (let i = 0; i < clean.length; i++) {
    const val = parseInt(clean[i], 36) + 1;
    sum += val * (i + 1);
  }
  return CHECK_ALPHABET[sum % CHECK_ALPHABET.length];
}

function getNextDailySeq(regionCode, dateKey) {
  const counterKey = `${regionCode}-${dateKey}`;
  const next = (dailyCounters.get(counterKey) || 0) + 1;
  dailyCounters.set(counterKey, next);
  return next;
}

/**
 * Generates a deterministic Case ID with a daily council counter and Mod-31 check digit.
 *
 * @param {object} options
 * @param {string} options.council - Council name (e.g. "Santa Lucija", "Fgura")
 * @param {string} options.channel - Channel key ("web", "walkin", "phone", "whatsapp", "messenger", "email")
 * @param {number} [options.dailySeq] - Optional explicit daily counter (for PostgreSQL sequence later)
 * @param {Date}   [options.date] - Optional timestamp override (defaults to now)
 * @returns {string} Formatted Case ID (e.g. "SLU-WB-2612101805-01K")
 */
export function generateCaseId({ council, channel, dailySeq, date = new Date() }) {
  const regionCode =
    COUNCIL_CODES[council] ||
    (council || "GEN").replace(/[^a-zA-Z]/g, "").slice(0, 3).toUpperCase().padEnd(3, "X");

  const channelCode =
    CHANNEL_CODES[channel?.toLowerCase()] ||
    (channel || "OT").replace(/[^a-zA-Z]/g, "").slice(0, 2).toUpperCase().padEnd(2, "X");

  const { dateKey, timestamp } = getMaltaDateParts(date);
  const seq = dailySeq ?? getNextDailySeq(regionCode, dateKey);
  const seqCode = encodeDailyCounter(seq);

  const baseId = `${regionCode}-${channelCode}-${timestamp}-${seqCode}`;
  const checkDigit = computeCheckDigit(baseId);

  return `${baseId}${checkDigit}`;
}

/**
 * Verifies a Case ID's Mod-31 check digit to catch phone/counter typos immediately.
 *
 * @param {string} caseId
 * @returns {boolean}
 */
export function verifyCaseId(caseId) {
  if (typeof caseId !== "string") return false;
  const trimmed = caseId.trim().toUpperCase();
  if (!/^[A-Z]{3}-[A-Z]{2}-\d{10}-[0-9A-Z]{3,}$/.test(trimmed)) return false;

  const baseId = trimmed.slice(0, -1);
  const providedCheck = trimmed.slice(-1);
  return computeCheckDigit(baseId) === providedCheck;
}
