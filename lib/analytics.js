// Product analytics with PostHog (EU cloud). It runs without cookies or local storage:
// persistence is "memory", so each page load is a new anonymous visitor until GitHub sign-in.
// The client asks PostHog not to keep the IP address. Session replays mask every input
// except the rewrite drill's code editor.
// The loader queues calls, so track() works before PostHog arrives. The script loads when the
// browser is idle, after the first paint.

const KEY = "phc_mAnUKkNbMJAxzsLRKKhDc5iSzAynD9yQeG7qKGwNzvJf";
const HOST = "https://eu.i.posthog.com";
const ASSETS = "https://eu-assets.i.posthog.com/static/array.js";
// Local copies and plain static servers send nothing.
const LIVE = /(^|\.)bigohno\.dev$/.test(location.hostname);

const QUEUED = ["capture", "identify", "register", "setPersonProperties", "reset"];
function stub() {
  const ph = (window.posthog = window.posthog || []);
  if (ph.__loaded || ph._i) return ph;
  ph._i = [];
  ph.__SV = 1;
  ph.init = (token, config, name) => {
    const target = ph;
    target.people = target.people || [];
    QUEUED.forEach((m) => { target[m] = (...args) => target.push([m, ...args]); });
    ph._i.push([token, config, name]);
  };
  return ph;
}

if (LIVE) {
  const ph = stub();
  ph.init(KEY, {
    api_host: HOST,
    ui_host: "https://eu.posthog.com",
    persistence: "memory",
    disable_persistence: true,
    ip: false,
    autocapture: true,
    capture_pageview: false, // pageview() sends one per route, so app routes count.
    capture_pageleave: true,
    person_profiles: "identified_only",
    session_recording: {
      maskAllInputs: true,
      maskInputFn: (text, el) => (el && el.closest && el.closest(".CodeMirror") ? text : "*".repeat(text.length)),
    },
  });
  const load = () => {
    const s = document.createElement("script");
    s.async = true;
    s.crossOrigin = "anonymous";
    s.src = ASSETS;
    document.head.append(s);
  };
  if (document.readyState === "complete") setTimeout(load, 0);
  else window.addEventListener("load", () => setTimeout(load, 0), { once: true });
}

const ph = () => (LIVE ? window.posthog : null);

export function track(event, props = {}, beacon = false) {
  try { ph()?.capture(event, props, beacon ? { transport: "sendBeacon" } : undefined); } catch { /* analytics never breaks the page */ }
}

export function pageview() {
  track("$pageview");
}

// Milliseconds since start, counting only time the tab was visible.
export function activeClock() {
  const start = performance.now();
  let active = 0;
  let since = document.visibilityState === "visible" ? start : null;
  const onVis = () => {
    const now = performance.now();
    if (document.visibilityState === "visible") since = now;
    else if (since != null) { active += now - since; since = null; }
  };
  document.addEventListener("visibilitychange", onVis);
  return {
    total: () => Math.round(performance.now() - start),
    active: () => Math.round(active + (since != null ? performance.now() - since : 0)),
    stop: () => document.removeEventListener("visibilitychange", onVis),
  };
}

// Sign-in: a click on any sign-in link marks the tab; the next page with a login sends signed_in.
const PENDING = "ct2:signin";
document.addEventListener("click", (e) => {
  const a = e.target.closest && e.target.closest('a[href^="/auth/login"]');
  if (!a) return;
  track("sign_in_clicked", { from: a.classList.contains("acct-in") ? "account" : "share", path: location.pathname }, true);
  try { sessionStorage.setItem(PENDING, "1"); } catch { /* storage off: no signed_in event */ }
}, true);

// me: the /api/me answer. A signed-in viewer becomes a known person, keyed by GitHub login.
export function identify(me) {
  if (!me || !me.login) return;
  try {
    ph()?.identify(me.login, { login: me.login, name: me.login, avatar: me.avatar_url || null, github: `https://github.com/${me.login}` });
  } catch { /* fine */ }
  let pending = false;
  try { pending = sessionStorage.getItem(PENDING) === "1"; sessionStorage.removeItem(PENDING); } catch { /* fine */ }
  if (pending) track("signed_in", { login: me.login });
}
