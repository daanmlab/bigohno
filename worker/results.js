// Shared results: the D1 rows and the rules for what a client may report.
import { ladder } from "../problems/index.js";
import opener from "../problems/guess/slice-recursion.js";
import { stripMarkers } from "../lib/complexity.js";

// Height is how far up the ladder a user got: the index of the highest step reached (0 is the
// bottom), or TOP when the hardest problem is cleared. The page shows it only as a bar.
export const TOP = ladder.length;
export const OPENER = opener;
export const OPENER_CODE = stripMarkers(opener.code.js);
if (ladder[TOP - 1][0] !== opener.id) throw new Error("worker/results.js: the opener is not the first hardest problem");

export const LOGIN_RE = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/;

// Returns { opener, height } from untrusted input, or null when it is out of range.
export function cleanProgress(input) {
  if (!input || typeof input !== "object") return null;
  const o = input.opener ?? null;
  const h = input.height ?? 0;
  if (o !== null && o !== "hit" && o !== "miss") return null;
  if (!Number.isInteger(h) || h < 0 || h > TOP) return null;
  return { opener: o, height: h };
}

// The first opener answer stays; the height only goes up.
const UPSERT = `INSERT INTO results (github_id, login, login_lc, avatar_url, opener, height, updated_at)
VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)
ON CONFLICT (github_id) DO UPDATE SET
  login = excluded.login,
  login_lc = excluded.login_lc,
  avatar_url = excluded.avatar_url,
  opener = COALESCE(results.opener, excluded.opener),
  height = MAX(results.height, excluded.height),
  updated_at = CASE WHEN COALESCE(results.opener, excluded.opener) IS NOT results.opener
                      OR excluded.height > results.height
                      OR excluded.login IS NOT results.login
                      OR excluded.avatar_url IS NOT results.avatar_url
                    THEN excluded.updated_at ELSE results.updated_at END`;

export async function saveUser(db, user, progress) {
  const now = Math.floor(Date.now() / 1000);
  const p = progress || { opener: null, height: 0 };
  await db.batch([
    // A GitHub login can move to a new account after a rename. The newest sign-in owns it.
    db.prepare("DELETE FROM results WHERE login_lc = ?1 AND github_id != ?2").bind(user.login.toLowerCase(), user.id),
    db.prepare(UPSERT).bind(user.id, user.login, user.login.toLowerCase(), user.avatar_url, p.opener, p.height, now),
  ]);
}

export async function saveProgress(db, githubId, progress) {
  const now = Math.floor(Date.now() / 1000);
  return db.prepare(`UPDATE results SET
      opener = COALESCE(opener, ?2),
      height = MAX(height, ?3),
      updated_at = CASE WHEN (opener IS NULL AND ?2 IS NOT NULL) OR ?3 > height THEN ?4 ELSE updated_at END
    WHERE github_id = ?1
    RETURNING login, opener, height, updated_at`).bind(githubId, progress.opener, progress.height, now).first();
}

export const findByLogin = (db, login) =>
  db.prepare("SELECT github_id, login, avatar_url, opener, height, updated_at FROM results WHERE login_lc = ?1").bind(login.toLowerCase()).first();

export const findById = (db, id) =>
  db.prepare("SELECT login, opener, height, updated_at FROM results WHERE github_id = ?1").bind(id).first();
