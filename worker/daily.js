// Daily counts: per daily number, how many answers came in and how many missed. No user data.
// A client reports one answer per day. A cookie that holds only the daily number stops a
// second report from the same browser; it is not a login and identifies nobody.
import { daily, DAILY_START } from "../problems/index.js";

const DAY0 = Date.parse(DAILY_START + "T00:00:00Z") / 864e5;
// Visitors count days by their own clock, so a number one day either side of UTC is valid.
export function validNo(no, now = Date.now()) {
  const today = Math.floor(now / 864e5) - DAY0 + 1;
  return Number.isInteger(no) && no >= 1 && no >= today - 1 && no <= today + 1;
}
export const dailyId = (no) => daily[(no - 1) % daily.length];
export const COOKIE = "daily";

const ROW = "SELECT attempts, misses FROM daily_counts WHERE no = ?1";
const COUNT = `INSERT INTO daily_counts (no, attempts, misses) VALUES (?1, 1, ?2)
ON CONFLICT (no) DO UPDATE SET attempts = attempts + 1, misses = misses + excluded.misses
RETURNING attempts, misses`;

export async function readCounts(db, no) {
  const row = await db.prepare(ROW).bind(no).first();
  return { no, attempts: row ? row.attempts : 0, misses: row ? row.misses : 0 };
}
export async function addAnswer(db, no, missed) {
  const row = await db.prepare(COUNT).bind(no, missed ? 1 : 0).first();
  return { no, attempts: row.attempts, misses: row.misses };
}
export const reported = (request, no) =>
  (request.headers.get("Cookie") || "").split(/;\s*/).includes(`${COOKIE}=${no}`);
