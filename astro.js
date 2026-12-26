/* astro.js — 2026-08-12 개기일식의 관측지별 상황을 NASA 베셀 요소로 직접 계산한다.
 * 자료: Fred Espenak, NASA GSFC (VSOP87/ELP2000-85, ΔT = 71.4초)
 * https://eclipse.gsfc.nasa.gov/SEbeselm/SEbeselm2001/SE2026Aug12Tbeselm.html
 * 달 가장자리의 산과 골짜기는 넣지 않은 값이라 실제 접촉 시각과 1~3초 차이가 날 수 있다. */
const R = Math.PI / 180, DT = 71.4;
const B = { x: [0.475593, 0.5189288, -0.0000773, -0.0000088], y: [0.771161, -0.2301664, -0.0001245, 0.0000037], d: [14.79667, -0.012065, -0.000003], l1: [0.537954, 0.000094, -0.0000121], l2: [-0.008142, 0.0000935, -0.0000121], mu: [88.74776, 15.003093] };
const F1 = 0.0046141, F2 = 0.0045911, ev = (a, t) => a.reduceRight((s, c) => s * t + c, 0);
export function shadow(ut) { const t = ut + DT / 3600 - 18; return { x: ev(B.x, t), y: ev(B.y, t), d: ev(B.d, t) * R, mu: (ev(B.mu, t) - 0.00417807 * DT) * R, l1: ev(B.l1, t), l2: ev(B.l2, t) }; }
/* 관측지(위도, 경도 동경+)에서 세계시 ut(시간)의 해와 달. M은 해의 반지름을 1로 한 달의 위치(화면 오른쪽, 위쪽) */
export function at(lat, lon, ut) {
  const s = shadow(ut), H = s.mu + lon * R, p = lat * R, u1 = Math.atan(0.99664719 * Math.tan(p)), rs = 0.99664719 * Math.sin(u1), rc = Math.cos(u1), sd = Math.sin(s.d), cd = Math.cos(s.d);
  const u = s.x - rc * Math.sin(H), v = s.y - (rs * cd - rc * Math.cos(H) * sd), z = rs * sd + rc * Math.cos(H) * cd, L1 = s.l1 - z * F1, L2 = s.l2 - z * F2, m = Math.hypot(u, v);
  const alt = Math.asin(sd * Math.sin(p) + cd * Math.cos(p) * Math.cos(H)), az = Math.atan2(-Math.sin(H), Math.tan(s.d) * Math.cos(p) - Math.sin(p) * Math.cos(H));
  const q = Math.atan2(Math.sin(H), Math.tan(p) * cd - sd * Math.cos(H)), V = Math.atan2(u, v) - q, sep = (2 * m) / (L1 + L2);
  return { m, L1, L2, alt: alt / R, az: (az / R + 360) % 360, H, M: [-Math.sin(V) * sep, Math.cos(V) * sep], rm: (L1 - L2) / (L1 + L2), mag: (L1 - m) / (L1 + L2) };
}
const root = (f, a, c) => { for (let i = 0; i < 46; i++) { const m = (a + c) / 2; f(m) > 0 ? (a = m) : (c = m); } return (a + c) / 2; };
export function local(lat, lon) {
  let lo = 16.9, hi = 18.9; const g = (u) => at(lat, lon, u); for (let i = 0; i < 60; i++) { const a = lo + (hi - lo) / 3, c = hi - (hi - lo) / 3; g(a).m < g(c).m ? (hi = c) : (lo = a); }
  const max = (lo + hi) / 2, q = g(max), o = { lat, lon, max, alt: q.alt, az: q.az, H: q.H, rm: q.rm, total: q.m < -q.L2, dur: 0 };
  if (o.total) { o.C2 = root((u) => { const k = g(u); return k.m + k.L2; }, max - 0.05, max); o.C3 = root((u) => { const k = g(u); return -k.m - k.L2; }, max, max + 0.05); o.dur = (o.C3 - o.C2) * 3600; }
  return o;
}
/* 접촉 때의 방향과 해가 가려지는 빠르기 */
export function contacts(c) { const f = (u, s) => { const a = at(c.lat, c.lon, u), b = at(c.lat, c.lon, u + s / 3600), h = (k) => Math.hypot(...k.M); return { ang: Math.atan2(-a.M[1], -a.M[0]), rate: Math.abs(h(b) - b.rm - h(a) + a.rm) }; }; const a = f(c.C2, 1), b = f(c.C3, 1); return { va: a.ang, vb: b.ang, rate: a.rate }; }
/* 일식 때 보이는 행성: JPL 근사 궤도요소로 계산한 적경(시)·적위(도). 해는 9.497h, +14.80° */
export const PLANETS = { venus: [12.331, -3.39, 1], jupiter: [8.81, 18.33, 0.62], mercury: [8.509, 19.57, 0.4] };
export function planet(k, c) { const [ra, de] = PLANETS[k], H = c.H + (9.497 - ra) * 15 * R, d = de * R, p = c.lat * R, alt = Math.asin(Math.sin(d) * Math.sin(p) + Math.cos(d) * Math.cos(p) * Math.cos(H)) / R, az = Math.atan2(-Math.sin(H), Math.tan(d) * Math.cos(p) - Math.sin(p) * Math.cos(H)) / R; return { alt, daz: ((az - c.az + 540) % 360) - 180 }; }
export const hms = (h) => { const s = Math.floor(h * 3600 + 1e-6); return [(s / 3600) | 0, ((s / 60) | 0) % 60, s % 60].map((x) => String(x).padStart(2, "0")).join(":"); };
/* 중심선과 남북 한계선(위도, 경도) — NASA 경로표에서 17:24~18:32 UT과 해 질 녘의 끝점, 단위 도 */
const P = `7752.5,-2139.4,7630.4,-3310.7,7714.0,-2749.5;7526.4,-2251.9,7410.1,-3224.0,7450.2,-2754.3;7307.0,-2317.1,7156.4,-3131.6,7233.4,-2736.2;7053.1,-2315.5,6947.8,-3036.0,7021.9,-2704.7;6843.6,-2256.9,6743.4,-2937.9,6814.8,-2624.6;6637.6,-2226.2,6542.2,-2837.5,6611.1,-2537.8;6434.3,-2146.1,6343.6,-2734.6,6410.1,-2445.4;6232.9,-2057.7,6146.8,-2628.6,6211.0,-2347.6;6032.9,-2001.3,5951.4,-2519.0,6013.3,-2244.2;5833.6,-1856.6,5756.7,-2404.6,5816.3,-2134.4;5634.1,-1742.7,5602.2,-2244.3,5619.3,-2017.2;5433.7,-1617.7,5407.1,-2116.5,5421.7,-1850.8;5231.2,-1438.8,5210.6,-1938.8,5222.3,-1712.7;5025.0,-1241.1,5011.7,-1747.9,5020.0,-1519.0;4812.5,-1016.0,4808.8,-1538.3,4812.7,-1302.9;4702.3,-848.1,4705.0,-1423.8,4706.1,-1142.9;4548.1,-704.6,4559.0,-1300.5,4556.6,-1011.4;4427.4,-456.9,4449.9,-1125.2,4442.8,-823.9;4254.5,-205.1,4336.4,-933.1,4322.3,-611.3;4039.9,317.7,4215.8,-714.2,4149.0,-311.1;3942.5,620.4,4041.0,-402.4,3924.5,257.0;3942.5,620.4,3741.4,432.4,3840.8,524.9`;
const dm = (s) => { const v = +s, a = Math.abs(v), d = Math.floor(a / 100); return Math.sign(v) * (d + (a - d * 100) / 60); };
export const PATH = P.split(";").map((r) => { const n = r.split(",").map(dm); return { n: [n[0], n[1]], s: [n[2], n[3]], c: [n[4], n[5]] }; });
