const councilCodeMap = {
  "Santa Lucija": "SLU",
  Dingli: "DIN",
  Swieqi: "SWQ",
  Fgura: "FGR",
};

export function resolveCouncilCode(councilName) {
  return councilCodeMap[councilName] || "SLU";
}

export function getMaltaDateKey(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Malta",
    year: "2-digit",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return `${map.year}${map.month}${map.day}`;
}

export async function getNextDailySeq(client, councilCode, counterDate) {
  const sql = `
    INSERT INTO daily_counters (council_code, counter_date, last_seq)
    VALUES ($1, $2, 1)
    ON CONFLICT (council_code, counter_date)
    DO UPDATE SET last_seq = daily_counters.last_seq + 1
    RETURNING last_seq
  `;
  const { rows } = await client.query(sql, [councilCode, counterDate]);
  return rows[0].last_seq;
}
