// The light model. Same geometry, lamps and colors as the 3D scene. Units are meters. Audience is +z, stage left is +x.
export const D = Math.PI / 180;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(a[0], a[1], a[2]);
const nrm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const lum = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
export const mulberry = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// ---------- the stage
export const FIG = {
  ghost: { p: [2.8, 1.2, -5.2], yaw: -20 * D, h: 2.0, r: 0.36, brow: 30 },
  horatio: { p: [-2.3, 0, -2.6], yaw: 50 * D, h: 1.8, r: 0.27, brow: 56 },
  marcellus: { p: [-4.5, 0, -4.3], yaw: 62 * D, h: 1.8, r: 0.27, brow: 40 },
  barnardo: { p: [-5.7, 0, -3.1], yaw: 66 * D, h: 1.76, r: 0.27, brow: 40 },
};
export const PLAT = { x0: 0.2, x1: 9, z0: -9, z1: -3.9, y: 1.2 }, WALL = { z: -9, h: 6.2, x0: -8.5, x1: 9 };
export const LAMPS = {
  fl: { name: 'Front, house left', short: 'Front left', pos: [-7, 11, 4.5], half: 8.5 },
  fr: { name: 'Front, house right', short: 'Front right', pos: [7, 11, 4.5], half: 8.5 },
  sl: { name: 'Side, house left', short: 'Side left', pos: [-9.2, 2.7, -3.4], half: 12 },
  sr: { name: 'Side, house right', short: 'Side right', pos: [9.2, 3.4, -3.4], half: 12 },
  top: { name: 'Straight overhead', short: 'Top', pos: null, half: 13 },
  back: { name: 'High behind', short: 'Back', pos: [1, 9.6, -11], half: 12 },
  foot: { name: 'On the floor', short: 'Floor', pos: [0.6, 0.22, -0.3], half: 17 },
};
export const lampPos = (id, aim) => LAMPS[id].pos || [aim[0] + 0.05, 9.4, aim[2] - 0.05];
export const GELS = {
  clear: { name: 'No color', c: [1, 0.88, 0.7], css: '#ffe9c4' }, pale: { name: 'Pale blue', c: [0.5, 0.72, 1], css: '#a9cdff' }, deep: { name: 'Deep blue', c: [0.05, 0.17, 0.95], css: '#2f55f0' },
  green: { name: 'Green', c: [0.12, 0.8, 0.28], css: '#3fce74' }, amber: { name: 'Amber', c: [1, 0.5, 0.1], css: '#ffab3d' }, red: { name: 'Red', c: [0.92, 0.05, 0.03], css: '#f0392b' },
};
export const AIMS = { ghost: { name: 'Ghost', p: [2.8, 2.65, -5.2] }, horatio: { name: 'Horatio', p: [-2.3, 1.45, -2.6] }, watch: { name: 'The watch', p: [-5.0, 1.4, -3.7] }, wall: { name: 'Castle wall', p: [3.6, 4.2, -9] } };
export const SEATS = { tech: { name: 'Tech table', p: [0, 1.9, 13.5] }, c: { name: 'Row C', p: [0.6, 0.75, 6.2] }, balc: { name: 'Last row, balcony', p: [3.2, 9.6, 24] }, box: { name: 'Side box, house left', p: [-8.2, 4.7, 4.6] } };
export const TEST = ['c', 'balc', 'box'];

// ---------- sample points
const frame = (f) => { const s = Math.sin(f.yaw), c = Math.cos(f.yaw); return { f: [s, 0, c], r: [-c, 0, s], u: [0, 1, 0] }; }; // r is the figure's own right hand
const mix = (F, a, b, c) => nrm([F.f[0] * a + F.r[0] * b + F.u[0] * c, F.f[1] * a + F.r[1] * b + F.u[1] * c, F.f[2] * a + F.r[2] * b + F.u[2] * c]);
function facePts(k) {
  const g = FIG[k], F = frame(g), hd = add(g.p, [0, 1, 0], g.h * 0.915), P = (n, w, o = {}) => ({ who: k, p: add(hd, n, 0.11), n, w, F, brow: g.brow, ...o });
  return [P(mix(F, 1, 0, 0.35), 1), P(mix(F, 0.8, 0.6, 0), 1.2), P(mix(F, 0.8, -0.6, 0), 1.2), P(mix(F, 1, 0, -0.12), 1.2), P(mix(F, 1, 0.28, 0), 1.4, { eye: 1 }), P(mix(F, 1, -0.28, 0), 1.4, { eye: -1 })];
}
function bodyPts(k) {
  const g = FIG[k], F = frame(g), at = (n, y, r) => ({ who: k, p: add(add(g.p, [0, y, 0]), n, r), n, F });
  return [at([0, 1, 0], g.h, 0), at(mix(F, 0, 0.6, 1), g.h * 0.83, 0.2), at(mix(F, 0, -0.6, 1), g.h * 0.83, 0.2), at(mix(F, 1, 0.25, 0.1), g.h * 0.7, 0.2), at(mix(F, 1, -0.25, 0.1), g.h * 0.7, 0.2), at(mix(F, 0.15, 1, 0.1), g.h * 0.6, 0.3), at(mix(F, 0.15, -1, 0.1), g.h * 0.6, 0.3), at(mix(F, 1, 0, 0), g.h * 0.45, 0.3)];
}
const HF = facePts('horatio'), GF = facePts('ghost'), GB = bodyPts('ghost'), WB = [...facePts('marcellus'), ...facePts('barnardo')];
// what each seat sees just beside the Ghost
const hitBehind = (s, q) => { const d = sub(q, s), out = []; let t = (WALL.z - s[2]) / d[2]; let p = add(s, d, t); let n = [0, 0, 1], al = 0.3; if (d[1] < 0) { const tf = (PLAT.y - s[1]) / d[1], pf = add(s, d, tf); if (tf < t && pf[0] > PLAT.x0) { p = pf; n = [0, 1, 0]; } else { const t0 = -s[1] / d[1]; if (t0 < t && t0 > 1) { p = add(s, d, t0); n = [0, 1, 0]; } } } if (n[2] && p[1] > WALL.h) al = 0; out.push({ p: add(p, n, 0.02), n, al }); return out; };
const BG = Object.fromEntries(Object.entries(SEATS).map(([k, s]) => { const g = FIG.ghost, v = nrm(sub(g.p, s.p)), side = nrm([-v[2], 0, v[0]]); return [k, [-0.75, 0.75].flatMap((o) => [1.1, 1.75].flatMap((y) => hitBehind(s.p, add(add(g.p, [0, y, 0]), side, o))))]; }));
const WP = []; for (let x = 0; x <= 8; x += 0.5) for (let y = 1.6; y < WALL.h; y += 0.5) WP.push({ p: [x, y, WALL.z + 0.02], n: [0, 0, 1] });
const ALL = [...HF, ...GF, ...GB, ...WB, ...Object.values(BG).flat(), ...WP]; ALL.forEach((q, i) => { q.i = i; });

// ---------- light at a point
function blocked(L, q) { // figures, platform and wall between lamp and point
  const d = sub(q.p, L), dl2 = d[0] * d[0] + d[2] * d[2];
  for (const k in FIG) { if (k === q.who) continue; const f = FIG[k], t = clamp(((f.p[0] - L[0]) * d[0] + (f.p[2] - L[2]) * d[2]) / dl2, 0, 1); if (t > 0.985) continue; const c = add(L, d, t); if (Math.hypot(c[0] - f.p[0], c[2] - f.p[2]) < f.r && c[1] > f.p[1] && c[1] < f.p[1] + f.h) return true; }
  if (L[2] < WALL.z && q.p[2] > WALL.z) { const y = L[1] + d[1] * ((WALL.z - L[2]) / d[2]); if (y < WALL.h) return true; }
  if (L[1] < PLAT.y && q.p[1] >= PLAT.y && L[2] > PLAT.z1 && q.p[2] < PLAT.z1) { const y = L[1] + d[1] * ((PLAT.z1 - L[2]) / d[2]); if (y < PLAT.y) return true; }
  return false;
}
function brow(q, dir) { // eye sockets sit under the brow or the helmet, and behind the nose
  if (!q.eye) return 1; const f = dot(dir, q.F.f), r = dot(dir, q.F.r), el = Math.asin(clamp(dir[1], -1, 1)) / D, az = Math.atan2(r, f) / D;
  let v = 1 - ss(q.brow - 6, q.brow + 6, el); if (el < -65) v = 0; v *= 1 - ss(62, 80, Math.abs(az)); if (az * q.eye < 0) v *= 1 - ss(38, 58, Math.abs(az)); return v;
}
export function lampAt(ch, q, noGel) { // illuminance from one lamp at one sample, relative to a full uncolored lamp at its target
  const L = lampPos(ch.lamp, ch.aim), ax = nrm(sub(ch.aim, L)), v = sub(q.p, L), dist = len(v), u = [v[0] / dist, v[1] / dist, v[2] / dist], h = LAMPS[ch.lamp].half * D, c = Math.max(0, -dot(u, q.n)); if (!c) return 0;
  const k = ss(Math.cos(h), Math.cos(h * 0.55), dot(ax, u)); if (!k) return 0; const b = brow(q, [-u[0], -u[1], -u[2]]); if (!b || blocked(L, q)) return 0; const d0 = LAMPS[ch.lamp].throw; return (c * k * b * d0 * d0) / (dist * dist);
}
for (const k in LAMPS) { const l = LAMPS[k]; const d = (a) => len(sub(AIMS[a].p, lampPos(k, AIMS[a].p))); l.throw = k === 'foot' ? d('ghost') * 0.85 : (d('ghost') + d('horatio')) / 2; }
export const contrib = (ch) => ALL.map((q) => lampAt(ch, q)); // geometry only; level and gel multiply later
export const same = (a, b) => a && b && a.lamp === b.lamp && len(sub(a.aim, b.aim)) < 1e-6;

// ---------- what the audience gets
const NEED = { face: 0.2, focus: 1.5, bg: 2.5, eyes: 0.05, cold: 1.35, shape: 2.2, sep: 0.22, size: 1.4, crisp: 4, watch: 0.4 };
export { NEED };
export function measure(chs, cache) {
  const on = chs.filter((c) => c && c.lamp && c.aim && c.level > 0), C = on.map((c) => (cache ? cache(c) : contrib(c)));
  const E = (q) => { const o = [0, 0, 0]; on.forEach((c, i) => { const e = C[i][q.i] * c.level, g = GELS[c.gel || 'clear'].c; if (e) { o[0] += e * g[0]; o[1] += e * g[1]; o[2] += e * g[2]; } }); return o; }, Y = (q) => lum(E(q));
  const face = (P, s) => { let a = 0, b = 0; for (const q of P) { const v = Math.max(0, dot(q.n, nrm(sub(SEATS[s].p, q.p)))) * q.w; a += v * Y(q); b += v; } return b > 0.05 ? a / b : 0; };
  const per = (f) => Object.fromEntries(Object.keys(SEATS).map((s) => [s, f(s)])), hf = per((s) => face(HF, s)), gf = per((s) => face(GF, s));
  const gb = per((s) => { const L = GB.filter((q) => dot(q.n, nrm(sub(SEATS[s].p, q.p))) > -0.35).map(Y).sort((a, b) => b - a); return (L[0] + L[1] + L[2]) / 3; });
  const bg = per((s) => { const B = BG[s]; return B.reduce((a, q) => a + Y(q) * q.al, 0) / B.length + 0.004; });
  const w = WB.reduce((a, q) => a + Y(q) * q.w, 0) / WB.reduce((a, q) => a + q.w, 0);
  const sum = (P) => P.reduce((a, q) => { const e = E(q); return [a[0] + e[0], a[1] + e[1], a[2] + e[2]]; }, [0, 0, 0]), gc = sum(GB), hc = sum(HF), ch = (c) => { const s = c[0] + c[1] + c[2]; return s < 0.02 ? null : [c[0] / s, c[1] / s]; }, A = ch(gc), B = ch(hc);
  // the shadow the Ghost throws on the wall, largest over lamps that light the wall around him
  let size = 0, crisp = 0; on.forEach((c, i) => {
    const L = lampPos(c.lamp, c.aim), g = FIG.ghost; if (L[2] < g.p[2] + 0.3) return; const k = (WALL.z - L[2]) / (g.p[2] - L[2]), topY = L[1] + (g.p[1] + g.h - L[1]) * k, lowY = Math.max(PLAT.y, L[1] + (g.p[1] + 0.25 - L[1]) * k), cx = L[0] + (g.p[0] - L[0]) * k, top = Math.min(topY, WALL.h), hh = top - lowY; if (hh < 0.3) return;
    const ring = [[-1.1, 0.6], [1.1, 0.6], [0, 1.12], [-1.1, 0.25], [1.1, 0.25]].map(([a, b]) => ({ p: [cx + a * k * 0.75, Math.min(WALL.h - 0.1, lowY + hh * b), WALL.z + 0.02], n: [0, 0, 1] })), core = [0.35, 0.6, 0.85].map((b) => ({ p: [cx, lowY + hh * b, WALL.z + 0.02], n: [0, 0, 1] }));
    const all = (q) => on.reduce((a, c2) => a + lampAt(c2, q) * c2.level * lum(GELS[c2.gel || 'clear'].c), 0), lit = ring.map(all).sort((a, b) => b - a), dark = core.reduce((a, q) => a + all(q), 0) / 3, edge = (lit[0] + lit[1] + lit[2]) / 3; if (edge < 0.05) return; const cr = (edge + 0.01) / (dark + 0.01), sz = hh / (g.h); if (cr > 1.5 && sz * Math.min(cr, 4) > size * Math.min(crisp, 4)) { size = sz; crisp = cr; }
  });
  const eyes = Math.max(Y(GF[4]), Y(GF[5])), sideR = Y(GF[1]) + Y(GB[5]), sideL = Y(GF[2]) + Y(GB[6]), hi = Math.max(sideR, sideL), lo = Math.min(sideR, sideL);
  return { hf, gf, gb, bg, focus: per((s) => (gb[s] * 0.6) / Math.max(hf[s] * 0.55, 0.02)), back: per((s) => (gb[s] * 0.6) / bg[s]), eyes, cold: gc[2] / Math.max(gc[0], 0.02), shape: hi < 0.08 ? 0 : hi / (lo + 0.03), sep: A && B ? Math.hypot(A[0] - B[0], A[1] - B[1]) : 0, size, crisp, watch: w / Math.max(hf.c, 0.02), watchY: w, gc, hc, edge: (Y(GB[0]) + Y(GB[1]) + Y(GB[2])) / 3, hshape: (() => { const p = Y(HF[1]), q = Y(HF[2]); return Math.max(p, q) < 0.06 ? 0 : Math.max(p, q) / (Math.min(p, q) + 0.03); })() };
}
// ---------- the director's notes. Each returns pass or fail per seat plus the number shown afterwards.
const f1 = (x) => (Math.round(x * 10) / 10).toFixed(1), pc = (x) => Math.round(x * 100) + '%';
export const NOTES = {
  face: { say: 'I need Horatio’s face. The audience meets the Ghost through him.', tag: 'Horatio’s face', fn: 'see', test: (m, s) => m.hf[s] >= NEED.face, read: (m, s) => `${pc(m.hf[s])} of full light on the part of his face you can see. Needs ${pc(NEED.face)}.` },
  focus: { say: 'When it comes, every eye goes to the Ghost first.', tag: 'Eyes go to the Ghost', fn: 'focus', test: (m, s) => m.focus[s] >= NEED.focus && m.back[s] >= NEED.bg, read: (m, s) => `The Ghost is ${f1(m.focus[s])} times as bright as Horatio’s face and ${m.back[s] > 50 ? 'over 50' : f1(m.back[s])} times his own background. Needs ${NEED.focus} and ${NEED.bg}.` },
  eyes: { say: 'Do not give me the Ghost’s eyes. A suit of armor, and something inside it.', tag: 'No eyes in the helmet', fn: 'mood', test: (m) => m.eyes <= NEED.eyes && Math.max(m.gb.c, m.gb.balc) > 0.12, read: (m) => `${pc(m.eyes)} of full light reaches his eyes. Limit ${pc(NEED.eyes)}, with the armor still lit.` },
  cold: { say: 'It is midnight and bitter cold. The light on the Ghost has to feel like it.', tag: 'Cold on the Ghost', fn: 'mood', test: (m) => m.cold >= NEED.cold, read: (m) => `Blue is ${f1(m.cold)} times red on the Ghost. Needs ${NEED.cold}.` },
  gface: { say: 'I want to see the Ghost’s face. This is somebody’s father.', tag: 'The Ghost’s face', fn: 'see', test: (m, s) => m.gf[s] >= NEED.face * 0.8, read: (m, s) => `${pc(m.gf[s])} of full light on the part of his face you can see. Needs ${pc(NEED.face * 0.8)}.` },
  shape: { say: 'Do not flatten him. One side of him should fall into shadow.', tag: 'The Ghost has shape', fn: 'shape', test: (m) => m.shape >= NEED.shape, read: (m) => `His bright side gets ${m.shape > 50 ? 'over 50' : f1(m.shape)} times the light of his dark side. Needs ${NEED.shape}.` },
  sep: { say: 'He does not belong to their world. His light should be a different color from Horatio’s.', tag: 'Two worlds, two colors', fn: 'mood', test: (m) => m.sep >= NEED.sep, read: (m) => `Color distance between the two is ${m.sep.toFixed(2)}. Needs ${NEED.sep}.` },
  size: { say: 'I want the dead King bigger than the living. Throw his shadow up the castle wall.', tag: 'A giant on the wall', fn: 'mood', test: (m) => m.size >= NEED.size, read: (m) => (m.size ? `The shadow on the wall is ${f1(m.size)} times his height. Needs ${NEED.size}.` : 'No readable shadow of the Ghost on the wall.') },
  crisp: { say: 'That shadow has to be black. No other light washing it out.', tag: 'The shadow stays black', fn: 'focus', test: (m) => m.crisp >= NEED.crisp, read: (m) => (m.crisp ? `The lit wall is ${m.crisp > 50 ? 'over 50' : f1(m.crisp)} times the shadow. Needs ${NEED.crisp}.` : 'No readable shadow of the Ghost on the wall.') },
  watch: { say: 'Marcellus and Barnardo can sink into the dark. This is between Horatio and the King.', tag: 'The watch falls away', fn: 'focus', test: (m) => m.hf.c >= NEED.face * 0.6 && m.watch <= NEED.watch, read: (m) => `The two guards get ${pc(Math.min(m.watch, 9.99))} of the light on Horatio. Limit ${pc(NEED.watch)}.` },
};
export const BRIEFS = {
  armor: { title: 'The thing in the armor', line: 'It harrows me with fear and wonder.', cite: 'Horatio, 1.1', notes: ['face', 'focus', 'eyes', 'cold'] },
  father: { title: 'Somebody’s father', line: 'A countenance more in sorrow than in anger.', cite: 'Horatio, 1.2', notes: ['face', 'gface', 'shape', 'sep'] },
  giant: { title: 'The dead King, enormous', line: 'We do it wrong, being so majestical', cite: 'Marcellus, 1.1', notes: ['face', 'size', 'crisp', 'watch'] },
};
export const judge = (brief, m) => BRIEFS[brief].notes.map((id) => { const by = Object.fromEntries(TEST.map((s) => [s, NOTES[id].test(m, s)])), bad = TEST.filter((s) => !by[s]); return { id, by, ok: !bad.length, bad, tech: NOTES[id].test(m, 'tech') }; });
// ---------- what each lamp does: turn it off and see what is lost
export const JOBS = { see: { name: 'Lets us see', long: 'visibility' }, shape: { name: 'Gives shape', long: 'modeling' }, focus: { name: 'Pulls the eye', long: 'selective focus' }, mood: { name: 'Sets the mood', long: 'mood' } };
export function effects(chs, i) {
  const a = measure(chs), rest = chs.map((c, k) => (k === i ? null : c)), b = measure(rest), out = {}, put = (fn, name, x, y, fmt) => { if (x < 0.001) return; const d = (x - y) / x; if (!out[fn] || d > out[fn].d) out[fn] = { d, name, x, y, txt: `${name} goes from ${fmt(x)} to ${fmt(y)}` }; };
  const t1 = (x) => (x > 50 ? 'over 50 times' : x < 0.05 ? 'nothing' : f1(x) + ' times'); if (a.hf.c > 0.06) put('see', 'light on Horatio’s face', a.hf.c, b.hf.c, pc); if (a.gf.c > 0.06) put('see', 'light on the Ghost’s face', a.gf.c, b.gf.c, pc); if (a.gb.c > 0.06) put('see', 'light on the Ghost', a.gb.c, b.gb.c, pc);
  if (a.gb.c > 0.06) { put('focus', 'the Ghost against his background', a.back.c, b.back.c, t1); put('focus', 'the Ghost against Horatio', a.focus.c, b.focus.c, t1); } if (a.crisp > 1.5) put('focus', 'the lit wall against the shadow', a.crisp, b.crisp, t1);
  if (a.shape > 1.6) put('shape', 'the bright side of the Ghost against his dark side', a.shape, b.shape, t1); if (a.gb.c > 0.06 && a.edge > 0.12) put('shape', 'light along the Ghost’s head and shoulders', a.edge, b.edge, pc); if (a.hshape > 1.6) put('shape', 'the bright side of Horatio’s face against the dark side', a.hshape, b.hshape, t1);
  if (a.size) put('mood', 'the shadow on the wall', a.size, b.size, (x) => (x ? f1(x) + ' times his height' : 'nothing')); if (a.sep > 0.1) put('mood', 'the color difference between the two worlds', a.sep, b.sep, (x) => x.toFixed(2)); const sat = (c) => { const s = c[0] + c[1] + c[2]; return s < 0.05 ? 0 : (Math.max(...c) - Math.min(...c)) / s; }; if (sat(a.gc) > 0.2) put('mood', 'the strength of color on the Ghost', sat(a.gc), sat(b.gc), pc); if (sat(a.hc) > 0.25) put('mood', 'the strength of color on Horatio', sat(a.hc), sat(b.hc), pc); if (a.eyes > 0.05 && a.eyes > b.eyes) put('mood', 'light in the Ghost’s eyes', a.eyes, b.eyes, pc);
  return out;
}
export const does = (e, fn) => !!(e[fn] && e[fn].d >= 0.25);
// ---------- portraits
export const LOOKS = [
  { id: 'front45', name: 'High front, off to one side', az: 42, el: 42, say: 'This is close to daylight. Shadows are small and the expression reads.', src: 's' },
  { id: 'side', name: 'Side light', az: 88, el: 8, say: 'Half the face is lost and the shape of the head is strong.', src: 'e' },
  { id: 'below', name: 'Light from below', az: 10, el: -46, say: 'Shadows run up the face. ETC describes the result as unnatural.', src: 'e' },
  { id: 'top', name: 'Overhead', az: 14, el: 72, say: 'The brow and the nose throw shadow over the eyes and mouth.', src: 'e' },
  { id: 'rim', name: 'High behind', az: 142, el: 34, say: 'The face goes dark. A line of light lifts the head off the background.', src: 's' },
];
export const vecOf = (az, el) => [Math.sin(az * D) * Math.cos(el * D), Math.sin(el * D), Math.cos(az * D) * Math.cos(el * D)];
export const angleOff = (a, b) => Math.acos(clamp(dot(vecOf(a.az, a.el), vecOf(b.az, b.el)), -1, 1)) / D;
export const matchPts = (off) => (off <= 14 ? 2 : off <= 28 ? 1 : 0);
// ---------- the red cloak: how bright red cloth looks under each color
export const RED = [0.2, 0.012, 0.018];
export const cloakY = (g) => { const c = GELS[g].c; return lum([c[0] * RED[0], c[1] * RED[1], c[2] * RED[2]]); };
export const darkest = () => Object.keys(GELS).sort((a, b) => cloakY(a) - cloakY(b))[0];
// ---------- versions
const AB = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const newCode = () => Array.from({ length: 5 }, () => AB[Math.floor(Math.random() * AB.length)]).join('');
const seedOf = (s) => { let h = 2166136261; for (const c of s.toUpperCase()) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const memo = new Map(), cc = (c) => { const k = c.lamp + c.aim.join(); if (!memo.has(k)) memo.set(k, contrib(c)); return memo.get(k); };
export const LEVELS = [0.25, 0.35, 0.5, 0.65, 0.8, 1];
const GUESS = { armor: { ghost: ['back', 'top', 'fr', 'sr'], gels: ['pale', 'deep'], hg: ['clear', 'pale', 'amber'] }, father: { ghost: ['fl', 'sl', 'foot'], gels: ['pale', 'green', 'deep'], hg: ['clear', 'amber'] }, giant: { ghost: ['foot'], gels: ['pale', 'amber', 'green', 'clear'], hg: ['clear', 'pale', 'amber'] } };
export function findCue(brief, r) { // a passing cue built the way a designer would start
  const G = GUESS[brief], pick = (a) => a[Math.floor(r() * a.length)]; for (let n = 0; n < 6000; n++) { const gl = pick(G.ghost), hl = pick(['fr', 'fr', 'foot', 'fl'].filter((x) => x !== gl)), ex = pick(Object.keys(LAMPS).filter((x) => x !== gl && x !== hl)), eg = r() < 0.5; const chs = [{ lamp: gl, aim: AIMS.ghost.p, level: pick([0.65, 0.8, 1]), gel: pick(G.gels) }, { lamp: hl, aim: AIMS.horatio.p, level: pick(LEVELS), gel: pick(G.hg) }, { lamp: ex, aim: eg ? AIMS.ghost.p : AIMS.horatio.p, level: pick(LEVELS), gel: pick(eg ? G.gels : G.hg) }]; if (judge(brief, measure(chs, cc)).every((x) => x.ok)) return chs; } return null;
}
const PROPS = ['lamp', 'aim', 'level', 'gel'];
export function breakCue(brief, r) { // change one thing about one lamp so that exactly one note fails
  for (let k = 0; k < 40; k++) { const good = findCue(brief, r); if (!good) return null; const T = []; good.forEach((c, i) => { for (const id of Object.keys(LAMPS)) if (!good.some((x) => x.lamp === id)) T.push([i, 'lamp', id]); for (const a of ['ghost', 'horatio', 'watch']) if (AIMS[a].p !== c.aim) T.push([i, 'aim', AIMS[a].p]); for (const l of LEVELS) if (Math.abs(l - c.level) > 0.2) T.push([i, 'level', l]); for (const g of Object.keys(GELS)) if (g !== c.gel) T.push([i, 'gel', g]); }); T.sort(() => r() - 0.5);
    for (const [i, p, v] of T) { const bad = good.map((c, j) => (j === i ? { ...c, [p]: v } : { ...c })), j = judge(brief, measure(bad, cc)), f = j.filter((x) => !x.ok); if (f.length === 1) return { brief, good, bad, i, prop: p, fail: f[0].id, seat: f[0].bad[0], everywhere: f[0].bad.length === 3 }; } } return null;
}
export const diffs = (a, b) => a.flatMap((c, i) => PROPS.filter((p) => (p === 'aim' ? c.aim.join() !== b[i].aim.join() : c[p] !== b[i][p])).map((p) => [i, p]));
export function version(code) {
  code = (code || newCode()).toUpperCase().replace(/[^A-Z0-9]/g, '').padEnd(5, 'A').slice(0, 5); const r = mulberry(seedOf(code)), sg = () => (r() < 0.5 ? -1 : 1), jit = (l) => ({ ...l, az: sg() * (l.az + (r() - 0.5) * 12), el: l.el + (r() - 0.5) * 10 }); const easy = r() < 0.5 ? LOOKS[0] : LOOKS[1], hard = [LOOKS[2], LOOKS[3], LOOKS[4]][Math.floor(r() * 3)], B = Object.keys(BRIEFS).sort(() => r() - 0.5);
  const brief = B[0]; let fix = breakCue(B[1], r) || breakCue(B[2], r); return { code, looks: [jit(easy), jit(hard)], brief, fix };
}
