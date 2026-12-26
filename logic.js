/* logic.js — 관측지, 시간표, 촬영 판정. 접촉 시각·지속 시간·해의 높이는 astro.js가 계산하고, 난이도와 점수는 게임용이다 */
import { local, contacts, at } from "./astro.js";
export const SITES = [
  { id: "iceland", lat: 64.0, lon: -22.56, land: "lava", coast: true, slow: 0.7, goal: 480 },
  { id: "greenland", lat: 71.0, lon: -24.0, land: "tundra", slow: 0.8, wind: true, goal: 520 },
  { id: "ship", lat: 65.225, lon: -25.6, land: "sea", sea: true, slow: 0.85, sway: true, goal: 540 },
  { id: "coruna", lat: 43.25, lon: -8.3, land: "green", coast: true, slow: 0.9, haze: true, goal: 540 },
  { id: "burgos", lat: 42.34, lon: -3.7, land: "wheat", slow: 1, ridge: true, goal: 560 },
  { id: "palma", lat: 39.6, lon: 2.8, land: "olive", coast: true, slow: 1, air: true, goal: 580 },
];
export const TARGETS = { partial: [60, 1.5], beads: [120, 0], ring: [200, 3], chromo: [140, 0.8], inner: [120, 2], outer: [140, 4.6], ring2: [200, 3] };
export const KEYS = Object.keys(TARGETS), MAXSCORE = KEYS.reduce((s, k) => s + TARGETS[k][0], 0);
/* 무한 모드의 가상 일식 */
export function fake(i, seed) {
  const r = (n) => { const x = Math.sin(seed * 12.9 + i * 78.2 + n * 37.7) * 43758.5; return x - Math.floor(x); }, dur = Math.round(150 - Math.min(85, i * 9) - r(1) * 25), all = ["wind", "sway", "haze", "ridge", "air"], c = { id: "fake", fake: true, n: i + 1, land: ["lava", "tundra", "green", "wheat", "olive", "sea"][Math.floor(r(2) * 6)], slow: Math.min(1.25, 0.9 + i * 0.05), goal: Math.min(760, 460 + i * 40), dur, rm: 1.02 + r(3) * 0.035, tilt: r(4) * 6.28, off: r(5) * 0.7, alt: 6 + r(6) * 26, cloud: i > 1 ? r(7) * 0.35 : 0 };
  c.sea = c.land === "sea"; c.coast = c.sea || r(8) < 0.5; const n = i < 1 ? 0 : i < 4 ? 1 : 2; for (let k = 0; k < n; k++) c[all[Math.floor(r(9 + k) * 5)]] = true; if (c.sea) { c.sway = true; c.ridge = false; } if (c.air) c.alt = 3; return c;
}
/* 한 판의 하늘: 실제 관측지면 베셀 요소, 가상 일식이면 직선 운동 */
export function sky(site, ll) {
  if (site.fake) { const k = site.rm - 1, b = k * site.off, v = (2 * Math.sqrt(k * k - b * b)) / site.dur, ca = Math.cos(site.tilt), sa = Math.sin(site.tilt), pos = (s) => { const x = v * (s - site.dur / 2); return [x * ca - b * sa, x * sa + b * ca]; }, ang = (s) => { const [x, y] = pos(s); return Math.atan2(-y, -x); }, h = (s) => Math.hypot(...pos(s)); return { dur: site.dur, alt: site.alt, az: 250, H: 1, lat: 45, lon: 0, total: true, va: ang(0), vb: ang(site.dur), rate: Math.abs(h(1) - h(0)), moon: (s) => ({ M: pos(s), rm: site.rm }), ut: (s) => 18 + s / 3600 }; }
  const c = local(...ll); if (!c.total) return c; Object.assign(c, contacts(c)); c.moon = (s) => { const q = at(c.lat, c.lon, c.C2 + s / 3600); return { M: q.M, rm: q.rm }; }; c.ut = (s) => c.C2 + s / 3600; return c;
}
/* 게임 시간(초) → 실제 시간(둘째 접촉에서 잰 초). 접촉 앞뒤만 실제 속도에 가깝고 나머지는 압축한다 */
export function timeline(dur, slow, mode) {
  const mid = Math.max(5.5, Math.min(11, (dur - 8) / 8)), seg = []; if (mode !== "learn") seg.push([mode === "quick" ? 4 : 8, -3000, -60, 3]); seg.push([mode === "learn" ? 2.5 : 4, -60, -9, 1.6], [13 / slow, -9, 4, 1], [mid, 4, dur - 4, 1], [11 / slow, dur - 4, dur + 7, 1], [mode === "learn" ? 1.5 : 5, dur + 7, dur + 2400, 0.4]);
  let t = 0; for (const s of seg) { s.t0 = t; t += s[0]; } const end = t; const real = (g) => { const s = seg.find((s) => g < s.t0 + s[0]) || seg[seg.length - 1], k = Math.min(1, Math.max(0, (g - s.t0) / s[0])), e = s[3] >= 1 ? 1 - (1 - k) ** s[3] : k ** (1 / s[3]); return s[1] + (s[2] - s[1]) * e; };
  const inv = (r) => { let a = 0, b = end; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; real(m) < r ? (a = m) : (b = m); } return a; }; return { end, real, inv, rate: (g) => (real(Math.min(end, g + 0.05)) - real(Math.max(0, g - 0.05))) / 0.1 };
}
export function windows(d) { return { beads: [-6.6, -2.4], ring: [-2.4, 0.6], chromo: [0.6, 4.6], inner: [1.6, d - 1.6], outer: [3, d - 2.4], chromo2: [d - 4.2, d - 0.7], ring2: [d - 0.7, d + 2.4] }; }
export function phase(s, d) { return s < -9 ? "partial" : s < -6.6 ? "off" : s < -2.4 ? "beads" : s < 0.6 ? "ring" : s < 4.6 ? "chromo" : s < d / 2 ? "inner" : s < d - 3 ? "outer" : s < d - 0.7 ? "ready" : s < d + 2.4 ? "ring2" : s < d + 9 ? "on" : "end"; }
const expo = (d) => { d = Math.abs(d); return d <= 0.55 ? 1 : d <= 1.05 ? 0.76 : d <= 1.6 ? 0.55 : d <= 2.1 ? 0.3 : 0.08; };
const SHK = [0, 0.05, 0.2, 0.55, 0.8, 1];
/* s: {t(실제 초), n(노출 칸), fil, speed(흔들림 0~1), cloud, air, block(능선에 가림)} */
export function judge(s, d) {
  const loss = lossOf(s), clear = 1 - Math.min(1, Math.max(0, (s.cloud - 0.75) / 0.75)), sharp = 1 - Math.min(0.95, s.speed * SHK[s.n] * 1.15), w = windows(d), c = [];
  const near = s.t > -9 && s.t < d + 7; if (!near) { if (!s.fil) return { key: "partial", q: 0, why: "burnt" }; c.push("partial"); } else if (s.fil) { if (s.t < -6.6 || s.t > d + 2.4) c.push("partial"); else return { key: phase(s.t, d), q: 0, why: "filterOn" }; } else for (const k in w) if (s.t >= w[k][0] && s.t <= w[k][1]) c.push(k === "chromo2" ? "chromo" : k);
  if (!c.length) return { key: "beads", q: 0, why: "burnt" }; let b = null; for (const key of c) { const diff = s.n - Math.min(5.6, TARGETS[key][1] + loss), e = expo(diff), q = e * sharp * clear * (s.block ? 0 : 1), v = q * TARGETS[key][0]; if (!b || v > b.v) b = { key, q, v, diff, sharp, clear }; }
  b.why = s.block ? "ridge" : clear < 0.6 ? "cloud" : sharp < 0.65 ? "blur" : b.diff > 0.55 ? "bright" : b.diff < -0.55 ? "dark" : "good"; return b;
}
export const lossOf = (s) => (s.air ? 1 : 0) + Math.min(1.6, s.cloud * 1.25);
export const grade = (q) => (q >= 0.8 ? 3 : q >= 0.5 ? 2 : q >= 0.2 ? 1 : 0);
export const mainKey = (p) => ({ off: "beads", ready: "ring2", on: "partial", end: "partial" }[p] || p);
