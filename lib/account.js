// The account corner: a quiet line at the bottom left of every view.
// Signed out, it holds the sign-in link. Signed in, it holds the GitHub avatar and login,
// which link to the result page /u/<login>, and a sign-out button.
// The app and the Worker pages both use it, so the corner looks the same everywhere.
// At the right end in every state: a "source" link to the public repository and the author's site.

const SOURCE = `<a class="acct-src" href="https://github.com/daanmlab/bigohno">source</a>`
  + `<a class="acct-src acct-by" href="https://daanbalm.com" rel="author">daanbalm.com</a>`;

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// Only GitHub avatar URLs pass. Anything else shows no image.
function avatarAt(url, size) {
  try {
    const u = new URL(url);
    if (u.protocol !== "https:" || u.hostname !== "avatars.githubusercontent.com") return null;
    u.searchParams.set("s", String(size));
    return u.toString();
  } catch {
    return null;
  }
}

// Returns { available, login, avatar_url }. A plain static server has no /api: available is false.
export async function fetchMe() {
  try {
    const r = await fetch("/api/me", { credentials: "same-origin" });
    if (!(r.headers.get("Content-Type") || "").includes("json")) return { available: false, login: null };
    const me = await r.json();
    return { available: true, login: me.login || null, avatar_url: me.avatar_url || "" };
  } catch {
    return { available: false, login: null };
  }
}

// el: the #account footer. signInHref: where the sign-in link goes (it can carry progress).
export function renderAccount(el, me, signInHref = "/auth/login") {
  if (!el) return;
  if (!me.available) {
    document.body.classList.remove("has-acct");
    el.remove();
    return;
  }
  if (!me.login) {
    el.innerHTML = `<a class="acct-in" href="${esc(signInHref)}">Sign in with GitHub</a>` + SOURCE;
    return;
  }
  const href = `/u/${encodeURIComponent(me.login)}`;
  const img = avatarAt(me.avatar_url, 40);
  const here = location.pathname === href ? ` aria-current="page"` : "";
  el.innerHTML = `<a class="acct-me" href="${esc(href)}"${here}>${img ? `<img src="${esc(img)}" width="18" height="18" alt="">` : ""}@${esc(me.login)}</a>`
    + `<form method="post" action="/auth/logout"><button type="submit" class="acct-out">Sign out</button></form>` + SOURCE;
}
