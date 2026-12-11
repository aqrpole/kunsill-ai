/**
 * ============================================================================
 * Deterministic Maltese (mt) vs. English (en) Language Detector
 * ============================================================================
 *
 * PURPOSE:
 * Replaces LLM-based language detection for citizen intake messages across
 * Maltese Local Councils. Runs synchronously in < 1ms with zero AI token cost,
 * enabling immediate bilingual acknowledgements even if the AI service is down.
 *
 * FIXED-LENGTH PERFORMANCE CAP:
 * Only the first `maxChars` characters (default: 300) of any message are
 * scanned, trimmed cleanly to the last word boundary. This guarantees O(1)
 * worst-case runtime regardless of whether a resident sends a 5-word WhatsApp
 * message or a 10-page email.
 *
 * SCORING STRATEGY (4 weighted signals):
 *   1. Unique Maltese diacritics (ċ, ġ, ħ, ż)      -> +3.0 pts per hit (MT)
 *      These characters do not exist in English.
 *   2. Maltese hyphenated prefixes & clitics       -> +1.5 pts per hit (MT)
 *      Catches both accented and ASCII Maltese (e.g., "fit-triq", "biz-zibel",
 *      "tal-kunsill", "ta'"). Street names like "Triq il-Kbira" inside English
 *      messages are kept low enough that English sentence words outweigh them.
 *   3. Maltese ASCII "gh" digraph (e.g. ghandna)   -> +1.5 pts per hit (MT)
 *      Handles residents typing Maltese on keyboards without accents.
 *   4. Bag-of-words stop words & council terms     -> +2.0 pts per hit (MT/EN)
 *      High-frequency function words and local-council vocabulary for both
 *      languages, including accent-free Maltese spellings.
 *
 * OUTPUT:
 *   {
 *     language: "mt" | "en",
 *     confidence: 0.00 - 1.00,
 *     isMixed: boolean,         // true for code-switched "Maltenglish"
 *     scores: { mt, en },
 *     scannedLength: number
 *   }
 * ============================================================================
 */

const DEFAULT_MAX_CHARS = 300;

// 1. Unique Maltese characters (absent from English)
const MT_DIACRITIC_REGEX = /[ċġħż]/g;

// 2. Maltese articles, contracted prepositions, and apostrophe clitics
const MT_CLITIC_REGEX =
  /\b(?:il-|l-|tal-|fil-|bil-|mill-|ghal-|għal-|fit-|bit-|biz-|biż-|fis-|bis-|fir-|bir-|fid-|bid-|ta'|ma'|sa'|f'|b'|x')/g;

// 3. Common Maltese "gh" / "għ" starts (avoids English words ending in -gh like "through", "light", "high")
const MT_GH_PREFIX_REGEX = /\b(?:gh|għ)[aeiou]/g;

// 4. Maltese bag of words (accented + common ASCII spellings)
const MT_WORDS = new Set([
  // Function & conversational words
  "hawn", "hemm", "fejn", "meta", "jekk", "ghax", "għax", "kif", "minn",
  "ghal", "għal", "fuq", "taht", "taħt", "qrib", "quddiem", "wara", "ukoll",
  "issa", "illum", "ilbierah", "ilbieraħ", "ghada", "għada", "mhux", "mhemmx",
  "dan", "din", "dawn", "dak", "dik", "dawk", "jien", "ahna", "aħna", "intom",
  "kollha", "kollox", "hafna", "ħafna", "ftit", "kbira", "zghira", "żgħira",
  "ghandi", "għandi", "ghandna", "għandna", "ghandkom", "għandkom", "nixtieq",
  "irrid", "qed", "qieghed", "qiegħed", "qieghda", "qiegħda", "kien", "kienet",
  "sar", "saret", "jista", "tista", "nistghu", "nistgħu", "grazzi", "bongu",
  "bonġu", "bonswa", "jekk", "joghgbok", "jogħġbok", "bhal", "bħal", "mhijiex",
  "tahdimx", "taħdimx", "jahdimx", "jaħdimx", "ma", "ta", "fi", "bi", "jew",
  // Local council domain words
  "kunsill", "lokali", "talba", "problema", "zibel", "żibel", "skart", "tindif",
  "bozza", "dawl", "bankina", "ilma", "karozza", "parkegg", "parkeġġ", "haddiem",
  "ħaddiem", "haxix", "ħaxix", "sigra", "siġra", "hofra", "ħofra", "toqba",
  "mkissra", "maqlugha", "maqlugħa", "periklu", "residenti", "lokalita", "lokalità",
]);

// 5. English bag of words (unambiguous function words + council terms)
const EN_WORDS = new Set([
  // Function & conversational words
  "the", "and", "is", "are", "was", "were", "there", "here", "this", "that",
  "these", "those", "with", "from", "have", "has", "had", "been", "will",
  "would", "could", "should", "please", "thank", "thanks", "hello", "good",
  "morning", "afternoon", "evening", "since", "today", "yesterday", "days",
  "weeks", "need", "needs", "want", "cannot", "cant", "dont", "didnt", "doesnt",
  "not", "very", "outside", "near", "front", "behind", "between", "our", "your",
  "they", "their", "them", "who", "what", "when", "where", "why", "how", "for",
  // Local council domain words
  "broken", "damaged", "street", "road", "pavement", "sidewalk", "streetlight",
  "light", "lamp", "garbage", "rubbish", "waste", "bulky", "refuse", "water",
  "leak", "parking", "traffic", "issue", "problem", "report", "council",
  "working", "fixed", "collected", "missed", "pothole", "tree", "bins", "clean",
  "dirty", "noise", "blocked", "danger", "dangerous", "resident", "request",
]);

/**
 * Slices text to a fixed character budget without cutting the final word in half.
 */
function sliceToFixedLength(text, maxChars) {
  const trimmed = text.trim();
  if (trimmed.length <= maxChars) return trimmed;

  const sliced = trimmed.slice(0, maxChars);
  const lastSpace = sliced.lastIndexOf(" ");
  return lastSpace > maxChars * 0.5 ? sliced.slice(0, lastSpace) : sliced;
}

/**
 * Scores a citizen message to classify it as Maltese ("mt") or English ("en").
 *
 * @param {string} message - Raw citizen message text
 * @param {object} [options]
 * @param {number} [options.maxChars=300] - Fixed character scan cap
 * @param {"en"|"mt"} [options.fallbackLang="en"] - Default if scores tie or are 0
 * @returns {{
 *   language: "en" | "mt",
 *   confidence: number,
 *   isMixed: boolean,
 *   scores: { mt: number, en: number },
 *   scannedLength: number
 * }}
 */
export function detectLanguage(
  message,
  { maxChars = DEFAULT_MAX_CHARS, fallbackLang = "en" } = {}
) {
  if (typeof message !== "string" || !message.trim()) {
    return {
      language: fallbackLang,
      confidence: 0,
      isMixed: false,
      scores: { mt: 0, en: 0 },
      scannedLength: 0,
    };
  }

  // Normalize curly apostrophes and lowercase inside fixed-length window
  const sample = sliceToFixedLength(message, maxChars)
    .toLowerCase()
    .replace(/[’‘]/g, "'");

  let mtScore = 0;
  let enScore = 0;

  // Signal 1: Unique Maltese diacritics
  const diacriticMatches = sample.match(MT_DIACRITIC_REGEX);
  if (diacriticMatches) {
    mtScore += diacriticMatches.length * 3.0;
  }

  // Signal 2: Maltese clitics & hyphenated prefixes
  const cliticMatches = sample.match(MT_CLITIC_REGEX);
  if (cliticMatches) {
    mtScore += cliticMatches.length * 1.5;
  }

  // Signal 3: Accent-free Maltese "gh" / "għ" word openings
  const ghMatches = sample.match(MT_GH_PREFIX_REGEX);
  if (ghMatches) {
    mtScore += ghMatches.length * 1.5;
  }

  // Signal 4: Bag-of-words lookup (split on non-letter separators)
  const tokens = sample
    .replace(/['’]/g, "")
    .split(/[^a-zċġħż]+/)
    .filter((w) => w.length >= 2);

  for (const word of tokens) {
    if (MT_WORDS.has(word)) mtScore += 2.0;
    if (EN_WORDS.has(word)) enScore += 2.0;
  }

  mtScore = Number(mtScore.toFixed(2));
  enScore = Number(enScore.toFixed(2));

  const total = mtScore + enScore;
  const language =
    mtScore === enScore ? fallbackLang : mtScore > enScore ? "mt" : "en";

  const confidence =
    total === 0 ? 0 : Number((Math.abs(mtScore - enScore) / total).toFixed(2));

  // Flag code-switching ("Maltenglish") when both languages contribute strongly
  const minScore = Math.min(mtScore, enScore);
  const maxScore = Math.max(mtScore, enScore);
  const isMixed = minScore >= 3.0 && minScore / maxScore >= 0.35;

  return {
    language,
    confidence,
    isMixed,
    scores: { mt: mtScore, en: enScore },
    scannedLength: sample.length,
  };
}
