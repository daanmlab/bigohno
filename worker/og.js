// The 1200x630 link preview for a result page, drawn as SVG and rasterised with resvg (wasm).
// It repeats the result page: who, the opener function, the verdict and the ladder bar.
import { Resvg, initWasm } from "@resvg/resvg-wasm";
import wasm from "@resvg/resvg-wasm/index_bg.wasm";
import regular from "./fonts/geist-mono-400.ttf";
import bold from "./fonts/geist-mono-700.ttf";
import { TOP, OPENER, OPENER_CODE } from "./results.js";
import { esc, verdictCopy } from "./pages.js";
import { avatarAt } from "./avatar.js";

// The DESIGN.md tokens, converted from oklch to sRGB hex for the rasteriser.
const C = { ground: "#0b0c0f", ink: "#f2f3f6", dim: "#a9acb3", quiet: "#8d9097", rule: "#383a40", kw: "#9ea1a8", err: "#f2675e", note: "#8bb5f6", help: "#63d892" };

let ready = null;
const init = () => (ready ||= initWasm(wasm));

async function avatarData(url) {
  const src = avatarAt(url, 176);
  if (!src) return null;
  try {
    const res = await fetch(src, { cf: { cacheTtl: 86400, cacheEverything: true } });
    const type = res.headers.get("Content-Type") || "";
    if (!res.ok || !/^image\/(png|jpeg)/.test(type)) return null;
    const bytes = new Uint8Array(await res.arrayBuffer());
    let bin = "";
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return `data:${type.split(";")[0]};base64,${btoa(bin)}`;
  } catch {
    return null;
  }
}

const KW = /^(function|return|if|else|const|let)$/;
function codeLine(line, x, y) {
  const lead = line.match(/^ */)[0].length;
  const parts = line.trim().split(/(\b(?:function|return|if|else|const|let)\b)/).filter(Boolean)
    .map((p) => `<tspan fill="${KW.test(p) ? C.kw : C.ink}">${esc(p)}</tspan>`).join("");
  return `<text x="${x}" y="${y}" xml:space="preserve"><tspan fill="${C.ink}">${" ".repeat(lead)}</tspan>${parts}</text>`;
}

export function svgFor(row, avatar) {
  const v = verdictCopy(row);
  const tone = { ok: C.help, e: C.err, n: C.note }[v.cls];
  const lines = OPENER_CODE.split("\n");
  const fs = 30; // code size; 0.6em advance keeps the longest line inside 1200 - 2x72
  const top = 236;
  const lh = Math.round(fs * 1.7);
  const pct = Math.min(row.height, TOP) / TOP;
  const barW = 420;
  const codeRows = lines.map((l, i) => `<text x="72" y="${top + i * lh}" fill="${C.quiet}" font-size="${Math.round(fs * 0.82)}">${i + 1}</text>${codeLine(l, 72 + fs * 0.6 * 3, top + i * lh)}`).join("");
  const diagY = top + lines.length * lh + 34;
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1200" height="630" viewBox="0 0 1200 630" font-family="Geist Mono">
  <rect width="1200" height="630" fill="${C.ground}"/>
  <g transform="translate(0 16)">
  <defs><clipPath id="av"><rect x="72" y="64" width="88" height="88" rx="4"/></clipPath></defs>
  ${avatar ? `<image x="72" y="64" width="88" height="88" clip-path="url(#av)" xlink:href="${avatar}" preserveAspectRatio="xMidYMid slice"/>` : `<rect x="72" y="64" width="88" height="88" rx="4" fill="${C.rule}"/>`}
  <rect x="72.5" y="64.5" width="87" height="87" rx="4" fill="none" stroke="${C.rule}"/>
  <text x="188" y="104" font-size="36" font-weight="700" fill="${C.ink}">@${esc(row.login)}</text>
  <text x="188" y="140" font-size="22" fill="${C.dim}">${esc(OPENER.title)} · ${esc(OPENER.difficulty)}</text>
  <g font-size="${fs}">${codeRows}</g>
  <text x="72" y="${diagY}" font-size="26"><tspan font-weight="700" fill="${tone}">${v.key}</tspan><tspan fill="${C.ink}"> ${esc(v.line)}</tspan></text>
  <text x="72" y="${diagY + 62}" font-size="22" fill="${C.dim}">ladder</text>
  <rect x="188" y="${diagY + 47}" width="${barW}" height="10" rx="1" fill="${C.rule}"/>
  ${pct > 0 ? `<rect x="188" y="${diagY + 47}" width="${Math.max(6, Math.round(barW * pct))}" height="10" rx="1" fill="${C.ink}"/>` : ""}
  <text x="1128" y="${diagY + 62}" font-size="22" fill="${C.dim}" text-anchor="end"><tspan fill="${C.ink}" font-weight="700">bigohno</tspan>.dev</text>
  </g>
</svg>`;
}

export async function renderOg(row) {
  await init();
  const svg = svgFor(row, await avatarData(row.avatar_url));
  const png = new Resvg(svg, {
    fitTo: { mode: "width", value: 1200 },
    font: { fontBuffers: [new Uint8Array(regular), new Uint8Array(bold)], defaultFontFamily: "Geist Mono", loadSystemFonts: false },
  }).render().asPng();
  return png;
}
