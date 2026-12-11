// First-party proxy for PostHog. The page sends events to /relay/* on bigohno.dev, so content
// blockers that drop third-party hosts do not drop them. Based on PostHog's Cloudflare proxy docs.
// /relay/static/* goes to the asset host (the PostHog library and its extensions).
// Everything else under /relay/ goes to the EU ingestion host.
export const RELAY = "/relay";
const API = "eu.i.posthog.com";
const ASSETS = "eu-assets.i.posthog.com";

export async function relay(request, ctx) {
  const url = new URL(request.url);
  const rest = url.pathname.slice(RELAY.length) || "/";
  const host = rest.startsWith("/static/") ? ASSETS : API;
  const target = new URL(`https://${host}${rest}${url.search}`);

  const headers = new Headers(request.headers);
  headers.delete("cookie");
  headers.set("host", host);
  const ip = request.headers.get("CF-Connecting-IP");
  if (ip) headers.set("X-Forwarded-For", ip);

  if (host === ASSETS && request.method === "GET") {
    // The library files are the same for every visitor: keep them in the edge cache.
    const cache = caches.default;
    const key = new Request(target.toString());
    const hit = await cache.match(key);
    if (hit) return hit;
    const res = await fetch(target, { headers });
    if (res.ok) ctx.waitUntil(cache.put(key, res.clone()));
    return res;
  }
  const res = await fetch(target, {
    method: request.method,
    headers,
    body: request.method === "GET" || request.method === "HEAD" ? null : request.body,
    redirect: "manual",
  });
  // Drop any cookie PostHog sets: the site runs without analytics cookies.
  const out = new Response(res.body, res);
  out.headers.delete("set-cookie");
  return out;
}
