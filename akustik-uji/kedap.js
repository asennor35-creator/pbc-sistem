/* PBC Kedap Suara — gambar kerja otomatis ruang kedap suara (ruang dalam ruang).
   Standar PBC (disetujui Des 2026): rangka @60 as-ke-as, nogging 120/240, rockwool 50 mm D60,
   gypsum akustik 12 mm (dalam) + 9 mm (luar), sambungan dalam 120 / luar 240, kolom luar digeser 60,
   plafon rangka 60x60 numpang di atas balok atas rangka dinding + hanger tiap 120 cm.
   Satuan internal: cm. Halaman A3 mendatar, satuan SVG = mm. */
(function () {
  'use strict';
  const RED = '#D62828', BLUE = '#014AA1', YEL = '#F2B705', INK = '#1a1a1a', GR = '#8a8a8a';
  const FONT = "Inter, 'DejaVu Sans', Arial, sans-serif";
  const SYS = {
    kayu: { SW: 5, SD: 10, BAR: 400, nm: 'Rangka kayu 5/10', mat: 'Kayu meranti 5/10', bar: 'batang 4 m', rw2: 5,
      rwlab: 'Rockwool 50 mm D60 2 lapis', anak: 'Balok anak kayu 5/7', induk: 'Balok induk kayu 5/10', ah: 7, ih: 10, iw: 5, stud: 0 },
    kanalc: { SW: 3.5, SD: 7.5, BAR: 600, nm: 'Rangka kanal C75', mat: 'Kanal C75 tebal 0,75 mm', bar: 'batang 6 m', rw2: 2.5,
      rwlab: 'Rockwool 50 mm + 25 mm D60', anak: 'Furring U-channel', induk: 'Main channel C-31', ah: 2.7, ih: 3.8, iw: 1.6, stud: 1 }
  };
  const OUT_S = 7.5;
  const fmt = v => { v = Math.round(v * 10) / 10; return Number.isInteger(v) ? String(v) : String(v).replace('.', ','); };
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

  // ---------- state ----------
  let K = { sys: 'kayu', top: 'dak', job: 'ruang', wsel: ['A'], pkt: 'prem', lamps: [{ x: 0, z: 0, auto: 1 }], outs: [], ac: [] };
  try { const v = JSON.parse(localStorage.getItem('pbcak_kedap') || 'null'); if (v) K = Object.assign(K, v); } catch (e) {}
  const save = () => { try { localStorage.setItem('pbcak_kedap', JSON.stringify(K)); } catch (e) {} };
  // mode "Dinding saja": hanya dinding terpilih, tanpa plafon
  const KEYS = ['A', 'B', 'C', 'D'], WNM = { A: 'depan', B: 'kanan', C: 'belakang', D: 'kiri' }, WAPP = { A: 'F', B: 'R', C: 'B', D: 'L' };
  const wallMode = () => K.job === 'dinding';
  const actWalls = () => { if (!wallMode()) return KEYS.slice(); const a = KEYS.filter(k => (K.wsel || []).includes(k)); return a.length ? a : ['A']; };
  // susunan gypsum: ruang penuh tetap 12 + 9 mm; dinding saja mengikuti paket penawaran (Standar 12 mm 1 lapis, Premium 12 + 12 mm)
  const GY = () => !wallMode() ? { a: 1.2, b: 0.9, lb: '9 mm', ruang: 1 } : K.pkt === 'std' ? { a: 1.2, b: 0, lb: '', std: 1 } : { a: 1.2, b: 1.2, lb: '12 mm', prem: 1 };
  const needD = () => { const a = actWalls(); return !wallMode() || a.includes('B') || a.includes('D') || (a.includes('A') && a.includes('C')); };
  let MODE = 'akustik';
  try { MODE = localStorage.getItem('pbcak_mode') || 'akustik'; } catch (e) {}
  let LOGO = '';

  // ---------- svg helper ----------
  class P {
    constructor() { this.o = []; }
    add(x) { this.o.push(x); }
    line(x1, y1, x2, y2, c = INK, w = 0.25, dash) { this.add(`<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" stroke="${c}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`); }
    rect(x, y, w, h, c = INK, sw = 0.25, fill = 'none', dash) { this.add(`<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${Math.max(0, w).toFixed(2)}" height="${Math.max(0, h).toFixed(2)}" fill="${fill}" stroke="${c}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`); }
    circ(x, y, r, c = INK, sw = 0.25, fill = 'none') { this.add(`<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${r.toFixed(2)}" fill="${fill}" stroke="${c}" stroke-width="${sw}"/>`); }
    text(x, y, t, sz = 2.4, c = INK, a = 'start', wgt = 400, rot) { this.add(`<text x="${x.toFixed(2)}" y="${y.toFixed(2)}" font-size="${sz}" fill="${c}" text-anchor="${a}" font-weight="${wgt}" font-family="${FONT}"${rot != null ? ` transform="rotate(${rot} ${x.toFixed(2)} ${y.toFixed(2)})"` : ''}>${t}</text>`); }
    svg() { return this.o.join(''); }
  }
  const tick = (p, x, y, c) => p.line(x - 0.9, y + 0.9, x + 0.9, y - 0.9, c, 0.3);
  function hchain(p, xs, y, X, c = RED, above = true, sz = 2.3) {
    xs = [...new Set(xs.map(v => Math.round(v * 10) / 10))].sort((a, b) => a - b);
    if (xs.length < 2) return;
    p.line(X(xs[0]) - 1.5, y, X(xs[xs.length - 1]) + 1.5, y, c, 0.2);
    xs.forEach(v => tick(p, X(v), y, c));
    for (let i = 0; i + 1 < xs.length; i++) {
      const a = xs[i], b = xs[i + 1]; if (b - a <= 0) continue;
      const w = X(b) - X(a); if (w < 2.6) continue;
      p.text((X(a) + X(b)) / 2, above ? y - 0.8 : y + 2.8, fmt(b - a), w < 4.5 ? 1.6 : sz, c, 'middle');
    }
  }
  function vchain(p, ys, x, Y, c = RED, left = true, sz = 2.3) {
    ys = [...new Set(ys.map(v => Math.round(v * 10) / 10))].sort((a, b) => a - b);
    if (ys.length < 2) return;
    p.line(x, Y(ys[0]) + 1.5, x, Y(ys[ys.length - 1]) - 1.5, c, 0.2);
    ys.forEach(v => tick(p, x, Y(v), c));
    for (let i = 0; i + 1 < ys.length; i++) {
      const a = ys[i], b = ys[i + 1]; if (b - a <= 0) continue;
      const h = Math.abs(Y(b) - Y(a)), my = (Y(a) + Y(b)) / 2;
      if (h < 3.2) { p.text(x + 1.2, my + 0.7, fmt(b - a), 1.6, c, 'start'); continue; }
      p.text(left ? x - 0.9 : x + 2.4, my, fmt(b - a), sz, c, 'middle', 400, -90);
    }
  }
  function viewLabel(p, x, y, num, title, scale) {
    p.circ(x + 4.5, y, 4.2, INK, 0.3);
    p.text(x + 4.5, y + 1.3, num, 3.4, INK, 'middle', 500);
    p.text(x + 11, y - 0.6, title, 2.6, INK, 'start', 500);
    p.line(x + 11, y + 0.6, x + 11 + Math.max(30, title.length * 1.5), y + 0.6, INK, 0.25);
    p.text(x + 11, y + 3.2, scale, 2.1, GR);
  }
  const SCALES = [10, 15, 20, 25, 30, 40, 50, 60, 75, 100, 125, 150, 200];
  // skala 1:N terkecil yang muat; mm per cm = 10/N
  const pickScale = (wcm, hcm, wmm, hmm) => { for (const n of SCALES) if (wcm * 10 / n <= wmm && hcm * 10 / n <= hmm) return n; return 200; };

  // eslint-disable-next-line no-undef
  const getS = () => { try { return (typeof S !== 'undefined' && S) || {}; } catch (e) { return {}; } };
  // ---------- geometri ----------
  function room() {
    const S = getS();
    const W = Math.round((S.W || 3) * 100), D = Math.round((S.D || 3) * 100), H = Math.round((S.H || 2.7) * 100);
    // A = depan (F, panjang W), B = kanan (R, panjang D), C = belakang (B, panjang W), D = kiri (L, panjang D)
    // u = jarak dari ujung kiri dinding dilihat dari DALAM ruangan
    const map = { F: ['A', W, p => p], R: ['B', D, p => p], B: ['C', W, p => W - p], L: ['D', D, p => D - p] };
    const walls = {};
    [['A', 'F', 'Dinding A (depan)'], ['B', 'R', 'Dinding B (kanan)'], ['C', 'B', 'Dinding C (belakang)'], ['D', 'L', 'Dinding D (kiri)']]
      .forEach(([k, w, n]) => { walls[k] = { key: k, app: w, name: n, len: map[w][1], ops: [], outs: [], ac: [] }; });
    (S.ops || []).forEach(o => {
      const m = map[o.wall]; if (!m) return;
      const c = m[2](o.pos * 100), w = o.w * 100;
      const sill = o.t === 'door' ? 0 : Math.round(o.sill * 100);
      walls[m[0]].ops.push({ t: o.t, u0: Math.round(c - w / 2), u1: Math.round(c + w / 2), sill, h: Math.round(o.h * 100) });
    });
    K.outs.forEach(o => { const m = map[o.wall]; if (m) walls[m[0]].outs.push({ t: o.t, u: m[2](o.pos * 100), h: o.h * 100 }); });
    K.ac.forEach(o => { const m = map[o.wall]; if (m) walls[m[0]].ac.push({ u: m[2](o.pos * 100), h: o.h * 100 }); });
    Object.values(walls).forEach(w => w.ops.forEach(o => { o.u0 = Math.max(0, o.u0); o.u1 = Math.min(w.len, o.u1); o.top = Math.min(H, o.sill + o.h); }));
    const lamps = K.lamps.map(l => l.auto ? { x: W / 2, z: D / 2 } : { x: l.x * 100, z: l.z * 100 });
    return { W, D, H, walls, lamps, name: (S.name || '').trim() };
  }

  function frame(w, H, sy, xj = [], yj = []) {
    const { SW } = sy, L = w.len, top = H - SW, m = [];
    const near = (a, b) => Math.abs(a - b) < SW - 0.01;
    // pelat bawah dipotong di pintu
    let segs = [[0, L]];
    w.ops.filter(o => o.t === 'door').forEach(o => { segs = segs.flatMap(([a, b]) => [[a, Math.min(b, o.u0)], [Math.max(a, o.u1), b]]).filter(([a, b]) => b - a > 1); });
    segs.forEach(([a, b]) => m.push({ t: 'pelat', x0: a, y0: 0, x1: b, y1: SW }));
    m.push({ t: 'pelat', x0: 0, y0: top, x1: L, y1: H });
    const ends = [0, SW, L - 2 * SW, L - SW];
    let jambs = [];
    w.ops.forEach(o => { [o.u0 - 2 * SW, o.u0 - SW, o.u1, o.u1 + SW].forEach(j => { if (j >= 0 && j <= L - SW) jambs.push(j); }); });
    jambs = jambs.filter(j => !ends.some(e => near(e, j)));
    const inOp = x => w.ops.find(o => x + SW > o.u0 + 0.01 && x < o.u1 - 0.01);
    const full = [...ends, ...jambs], crip = [];
    for (let c = 60; c < L - 0.01; c += 60) {
      const x = c - SW / 2;
      if (x < 2 * SW + 0.5 || x > L - 3 * SW - 0.5) continue;
      if (full.some(f => near(f, x))) continue;
      const o = inOp(x);
      if (o) crip.push({ x, o }); else full.push(x);
    }
    // tiang tambahan di sambungan gypsum yang tidak jatuh di tiang
    xj.forEach(j => {
      if (full.some(f => j >= f - 0.01 && j <= f + SW + 0.01) || crip.some(c => j >= c.x - 0.01 && j <= c.x + SW + 0.01)) return;
      const x = Math.min(L - SW, Math.max(0, j - SW / 2)), o = inOp(x);
      if (o) crip.push({ x, o }); else full.push(x);
    });
    const fx = [...new Set(full.map(v => Math.round(v * 100) / 100))].sort((a, b) => a - b);
    fx.forEach(x => m.push({ t: 'tiang', x0: x, y0: SW, x1: x + SW, y1: top }));
    w.ops.forEach(o => {
      if (o.top + SW < top - 1) m.push({ t: 'ambang', x0: o.u0, y0: o.top, x1: o.u1, y1: o.top + SW });
      if (o.t !== 'door' && o.sill - SW > SW + 1) m.push({ t: 'ambang', x0: o.u0, y0: o.sill - SW, x1: o.u1, y1: o.sill });
    });
    crip.forEach(({ x, o }) => {
      if (o.top + SW < top - 1) m.push({ t: 'tiang', x0: x, y0: o.top + SW, x1: x + SW, y1: top, crip: 1 });
      if (o.t !== 'door' && o.sill - SW > SW + 1) m.push({ t: 'tiang', x0: x, y0: SW, x1: x + SW, y1: o.sill - SW, crip: 1 });
    });
    let nog = [];
    for (let n = 120; n + SW / 2 < top - 2; n += 120) nog.push(n);
    yj.forEach(j => { if (j + SW / 2 < top - 2 && j - SW / 2 > SW && !nog.some(n => Math.abs(n - j) < SW)) nog.push(j); });
    nog = nog.sort((a, b) => a - b);
    nog.forEach(ny => {
      const y0 = ny - SW / 2, y1 = ny + SW / 2;
      const at = [...new Set(m.filter(b => b.t === 'tiang' && b.y0 <= y0 && b.y1 >= y1).map(b => b.x0))].sort((a, b) => a - b);
      for (let i = 0; i + 1 < at.length; i++) {
        const x0 = at[i] + SW, x1 = at[i + 1];
        if (x1 - x0 < 1) continue;
        const o = w.ops.find(o => x0 >= o.u0 - 0.1 && x1 <= o.u1 + 0.1);
        if (o && y1 > o.sill - SW && y0 < o.top + SW) continue;
        m.push({ t: 'nogging', x0, y0, x1, y1 });
      }
    });
    return { m, nog };
  }

  function cavities(w, H, sy, fr) {
    const { SW } = sy, top = H - SW, res = [];
    const lv = [SW, ...fr.nog.flatMap(n => [n - SW / 2, n + SW / 2]), top];
    for (let i = 0; i + 1 < lv.length; i += 2) {
      const b0 = lv[i], b1 = lv[i + 1], mid = (b0 + b1) / 2;
      const xs = [...new Set(fr.m.filter(b => b.t === 'tiang' && b.y0 <= mid && b.y1 >= mid).map(b => b.x0))].sort((a, b) => a - b);
      // kolom bukaan: tiang sependek pun dihitung
      const xsAll = [...new Set(fr.m.filter(b => b.t === 'tiang').map(b => b.x0))].sort((a, b) => a - b);
      for (let j = 0; j + 1 < xsAll.length; j++) {
        const x0 = xsAll[j] + SW, x1 = xsAll[j + 1];
        if (x1 - x0 < 1) continue;
        let ivs = [[b0, b1]];
        w.ops.forEach(o => {
          if (x0 >= o.u0 - 0.1 && x1 <= o.u1 + 0.1) {
            const c0 = o.t === 'door' ? 0 : o.sill - SW, c1 = o.top + SW;
            ivs = ivs.flatMap(([a, b]) => [[a, Math.min(b, c0)], [Math.max(a, c1), b]]).filter(([a, b]) => b - a > 1);
          }
        });
        if (!xs.length) continue;
        ivs.forEach(([a, b]) => res.push({ x0, y0: a, x1, y1: b }));
      }
    }
    return res;
  }

  function rwCount(cavs) {
    let full = 0; const short = [];
    cavs.forEach(c => { const h = c.y1 - c.y0, nw = Math.ceil((c.x1 - c.x0) / 60 - 0.01); if (h > 60) full += nw * Math.ceil(h / 120 - 0.01); else for (let i = 0; i < nw; i++) short.push(h); });
    short.sort((a, b) => b - a); const bins = [];
    short.forEach(s => { const b = bins.find(b => b.reduce((x, y) => x + y, 0) + s <= 120); b ? b.push(s) : bins.push([s]); });
    return full + bins.length;
  }

  const r5 = v => Math.round(v / 5) * 5;
  // batas lembar: 0, first, first+step, ..., len; potongan ujung < 40 cm digabung lalu dibagi ulang (utamakan kelipatan 60)
  // batas lembar: 0, first, first+step, ..., len; potongan ujung < 40 cm digabung lalu dibagi ulang.
  // boundsAll mengembalikan semua varian pembagian ulang; bounds = varian pertama (utamakan kelipatan 60).
  function boundsAll(len, first, step, grid = 60, MIN = 40) {
    const b = [0]; for (let x = first > 0.5 ? first : step; x < len - 0.5; x += step) b.push(x); b.push(len);
    let firstC = [null], lastC = [null];
    if (b.length > 2 && b[1] < MIN) {
      const nx = b[2], ok = v => v >= MIN && nx - v >= MIN && v <= step && nx - v <= step, c = [];
      for (let v = grid; v < nx; v += grid) if (ok(v)) c.push(v);
      [60, r5(nx / 2), r5(nx - 60)].forEach(v => ok(v) && c.push(v));
      firstC = c.length ? [...new Set(c)] : [r5(nx / 2)];
    }
    const n = b.length;
    if (n > 2 && b[n - 1] - b[n - 2] < MIN) {
      const pv = b[n - 3], ok = v => v - pv >= MIN && len - v >= MIN && v - pv <= step && len - v <= step, c = [];
      for (let v = Math.floor((len - MIN) / grid) * grid; v > pv; v -= grid) if (ok(v)) c.push(v);
      [len - 60, r5((pv + len) / 2), pv + 60].forEach(v => ok(v) && c.push(v));
      lastC = c.length ? [...new Set(c)] : [r5((pv + len) / 2)];
    }
    const out = [];
    firstC.forEach(f => lastC.forEach(l => { const v = b.slice(); if (l != null) v.splice(v.length - 2, 1, l); if (f != null) v.splice(1, 1, f); out.push(v); }));
    return out;
  }
  const bounds = (len, first, step) => boundsAll(len, first, step)[0];
  const inner = b => b.slice(1, -1);
  const clash = (a, b, tol = 15) => inner(a).some(x => inner(b).some(y => Math.abs(x - y) < tol));
  // pilih pasangan pola lapis dalam & luar: sambungan tidak segaris, sesedikit mungkin keluar dari grid
  function pickPair(len, fa, fb, step, grid, wg = 10, MIN = 60) {
    let best = null;
    fa.forEach((a, ia) => boundsAll(len, a, step, 60, MIN).forEach((A, va) => fb.forEach((b, ib) => boundsAll(len, b, step, 60, MIN).forEach((B, vb) => {
      if (clash(A, B)) return;
      const small = [A, B].reduce((n, X) => n + X.slice(1).filter((v, i) => v - X[i] < Math.min(59.5, MIN + 19.5)).length, 0);
      const sc = [...inner(A), ...inner(B)].filter(v => Math.abs(v / grid - Math.round(v / grid)) > 0.01).length * wg + small * 6 + ia * 3 + ib * 3 + va * 0.1 + vb * 0.1;
      if (!best || sc < best.sc) best = { sc, A, B };
    }))));
    return best || { A: bounds(len, fa[0], step), B: bounds(len, fb[0], step) };
  }
  function wallLayout(L, H, one) {
    const c = pickPair(L, [120], [60, 30, 90, 0], 120, 60), r = pickPair(H, [120], [240, 180, 210, 150], 240, 120, 10, 25);
    const cd = c.A, cl = c.B, rd = r.A, rl = r.B;
    const mk = (c, r) => { const cols = c.slice(0, -1).map((v, i) => [v, c[i + 1]]), rows = r.slice(0, -1).map((v, i) => [v, r[i + 1]]); return { cols, rows, sh: cols.flatMap(a => rows.map(b => ({ x0: a[0], y0: b[0], x1: a[1], y1: b[1] }))) }; };
    return { gd: mk(cd, rd), gl: mk(cl, rl), xj: one ? inner(cd) : [...inner(cd), ...inner(cl)], yj: one ? inner(rd) : [...inner(rd), ...inner(rl)] };
  }
  // lapis gypsum dinding: kolom 120 (dalam mulai 0, luar mulai 60); sambungan mendatar dalam 120 / luar 240
  function gypsumWall(L, H, lay) {
    const cols = [];
    if (lay === 'dalam') for (let x = 0; x < L - 0.5; x += 120) cols.push([x, Math.min(L, x + 120)]);
    else { cols.push([0, Math.min(60, L)]); for (let x = 60; x < L - 0.5; x += 120) cols.push([x, Math.min(L, x + 120)]); }
    const rows = [];
    let y = 0; const first = lay === 'dalam' ? 120 : 240;
    rows.push([0, Math.min(H, first)]); y = first;
    while (y < H - 0.5) { rows.push([y, Math.min(H, y + 240)]); y += 240; }
    const sh = []; cols.forEach(c => rows.forEach(r => sh.push({ x0: c[0], y0: r[0], x1: c[1], y1: r[1] })));
    return { cols, rows, sh };
  }

  // lapis gypsum plafon: lembar 240 (arah x) × 120 (arah z) mulai dari offset; potongan sisa digabung lurus
  function gypsumCeil(W, D, ox, oz) {
    const bx = [0]; for (let x = ox > 0.5 ? ox : 240; x < W - 0.5; x += 240) bx.push(x); bx.push(W);
    const bz = [0]; for (let z = oz > 0.5 ? oz : 120; z < D - 0.5; z += 120) bz.push(z); bz.push(D);
    const out = [];
    for (let i = 0; i + 1 < bx.length; i++) {
      const x0 = bx[i], x1 = bx[i + 1], partial = x1 - x0 < 239.5;
      let run = null;
      for (let j = 0; j + 1 < bz.length; j++) {
        const z0 = bz[j], z1 = bz[j + 1];
        if (!partial) { out.push({ x0, z0, x1, z1 }); continue; }
        if (run && z1 - run.z0 <= 240.5) run.z1 = z1; else { if (run) out.push(run); run = { x0, z0, x1, z1 }; }
      }
      if (run) out.push(run);
    }
    // baris sisa (tinggi < 120) di kolom penuh digabung dua kolom bila muat? tidak: tetap 240 × sisa
    return out;
  }
  const joints = (rs, a, b, lim) => [...new Set(rs.flatMap(r => [r[a], r[b]]).filter(v => v > 0.5 && v < lim - 0.5).map(v => Math.round(v)))];
  function ceilPieces(bx, bz) {
    const out = [];
    for (let i = 0; i + 1 < bx.length; i++) {
      const x0 = bx[i], x1 = bx[i + 1], partial = x1 - x0 < 239.5; let run = null;
      for (let j = 0; j + 1 < bz.length; j++) {
        const z0 = bz[j], z1 = bz[j + 1];
        if (!partial) { out.push({ x0, z0, x1, z1 }); continue; }
        if (run && z1 - run.z0 <= 240.5) run.z1 = z1; else { if (run) out.push(run); run = { x0, z0, x1, z1 }; }
      }
      if (run) out.push(run);
    }
    return out;
  }
  function ceilLayers(W, D) {
    const px = pickPair(W, [240], [W % 240, 120, 60, 180, 30].filter(v => v > 0.5), 240, 60, 2), pz = pickPair(D, [120], [D % 120, 60, 30, 90].filter(v => v > 0.5), 120, 60, 2);
    const bx12 = px.A, bx9 = px.B, bz12 = pz.A, bz9 = pz.B;
    return { g12: ceilPieces(bx12, bz12), g9: ceilPieces(bx9, bz9) };
  }

  function packSheets(pcs, SWW = 120, SHH = 240) {
    // rak sederhana: potongan (w,h) dimasukkan ke lembar 120×240 berdiri
    const P2 = pcs.map(p => ({ w: Math.min(p.w, p.h), h: Math.max(p.w, p.h) })).map(p => (p.h > SHH ? { w: p.w, h: p.h } : p)).sort((a, b) => b.h - a.h || b.w - a.w);
    const sheets = [];
    P2.forEach(p => {
      let ok = false;
      for (const s of sheets) {
        for (const sh of s) { if (sh.h >= p.h && sh.used + p.w <= SWW + 0.1) { sh.used += p.w; ok = true; break; } }
        if (ok) break;
        const usedH = s.reduce((a, b) => a + b.h, 0);
        if (usedH + p.h <= SHH + 0.1) { s.push({ h: p.h, used: p.w }); ok = true; break; }
      }
      if (!ok) sheets.push([{ h: p.h, used: p.w }]);
    });
    return sheets.length;
  }

  function cutBars(pcs, BAR) {
    const a = []; pcs.forEach(p => { let l = p; while (l > BAR) { a.push(BAR); l -= BAR; } if (l > 0.5) a.push(Math.round(l * 10) / 10); });
    a.sort((x, y) => y - x); const bars = [];
    a.forEach(p => { const b = bars.find(b => b.reduce((s, v) => s + v, 0) + p + 0.5 * b.length <= BAR); b ? b.push(p) : bars.push([p]); });
    return { pcs: a, bars };
  }

  function ceilFrame(R, sy, g) {
    const { W, D } = R;
    const ax = new Set([0, W]); for (let x = 60; x < W - 0.5; x += 60) ax.add(x);
    [...joints(g.g12, 'x0', 'x1', W), ...joints(g.g9, 'x0', 'x1', W)].forEach(v => ax.add(v));
    const anak = [...ax].sort((a, b) => a - b);
    const ind = []; for (let z = 30; z <= D - 29.5; z += 60) ind.push(z);
    if (!ind.length) ind.push(D / 2);
    const hx = []; for (let x = 30; x <= W - 29.5; x += 120) hx.push(x);
    if (hx.length && W - 30 - hx[hx.length - 1] > 60) hx.push(W - 30);
    if (!hx.length) hx.push(W / 2);
    const hang = []; ind.forEach(z => hx.forEach(x => hang.push({ x, z })));
    return { anak, ind, hang };
  }

  // ---------- hitung semua ----------
  function compute() {
    const R = room(), sy = SYS[K.sys] || SYS.kayu, H = R.H;
    const W8 = {};
    let framePcs = [], rwPer = 0, g12p = [], g9p = [], area = 0, perim = 0, notes = [];
    const act = actWalls(), WO = wallMode();
    Object.values(R.walls).filter(w => act.includes(w.key)).forEach(w => {
      const lay = wallLayout(w.len, H, !GY().b), gd = lay.gd, gl = lay.gl;
      const fr = frame(w, H, sy, lay.xj, lay.yj), cav = cavities(w, H, sy, fr);
      W8[w.key] = { w, fr, cav, gd, gl };
      fr.m.forEach(b => {
        let ln = (b.t === 'tiang') ? b.y1 - b.y0 : b.x1 - b.x0;
        if (b.t === 'tiang' && sy.stud && !b.crip) ln = H - 1;
        framePcs.push(ln);
      });
      rwPer += rwCount(cav);
      gd.sh.forEach(s => g12p.push({ w: s.x1 - s.x0, h: s.y1 - s.y0 }));
      if (GY().b) gl.sh.forEach(s => g9p.push({ w: s.x1 - s.x0, h: s.y1 - s.y0 }));
      const opA = w.ops.reduce((a, o) => a + (o.u1 - o.u0) * (o.top - o.sill), 0);
      area += w.len * H - opA; perim += w.len;
      w.outs.forEach(o => { if (w.ops.some(op => o.u > op.u0 - 10 && o.u < op.u1 + 10 && o.h < op.top + 10 && o.h > op.sill - 10)) notes.push(`${w.name}: ${o.t === 'saklar' ? 'saklar' : 'stop kontak'} di ${fmt(o.u)} cm bertabrakan dengan bukaan — geser posisinya.`); });
    });
    const cut = cutBars(framePcs, sy.BAR);
    const g = ceilLayers(R.W, R.D), cf = ceilFrame(R, sy, g);
    const cg12 = g.g12.map(r => ({ w: r.x1 - r.x0, h: r.z1 - r.z0 })), cg9 = g.g9.map(r => ({ w: r.x1 - r.x0, h: r.z1 - r.z0 }));
    // lampu dekat balok anak
    if (!WO) R.lamps.forEach((l, i) => { const near = [g.g12, g.g9].some(rs => [...joints(rs, 'x0', 'x1', R.W).map(j => Math.abs(j - l.x)), ...joints(rs, 'z0', 'z1', R.D).map(j => Math.abs(j - l.z))].some(d => d < 15)); if (near) notes.push(`Lampu ${i + 1} terlalu dekat sambungan gypsum plafon — geser minimal 15 cm dari sambungan.`); });
    if (!WO) R.lamps.forEach((l, i) => { const d = Math.min(...cf.anak.map(a => Math.abs(a - l.x))); if (d < 8) notes.push(`Lampu ${i + 1} terlalu dekat balok anak (${fmt(d)} cm) — geser minimal 8 cm supaya lubang tidak memotong rangka.`); });
    const ceilA = R.W * R.D;
    const rwCeil = Math.ceil(ceilA / (60 * 120) * 1.05);
    const anakLen = cf.anak.length * R.D, indLen = cf.ind.length * R.W;
    const ceilBars = cutBars([...cf.anak.map(() => R.D), ...cf.ind.map(() => R.W)], sy.BAR);
    const AW = act.map(k => W8[k].w), outsA = AW.flatMap(w => w.outs), nAc = AW.reduce((a, w) => a + w.ac.length, 0);
    const iso = AW.reduce((a, w) => a + 2 * w.len, 0), sealWall = Math.ceil(AW.reduce((a, w) => a + (2 * w.len + 2 * H) * 2, 0) / 1200);
    return { R, sy, W8, cut, rwPer, rwWall: rwPer * 2, g12: packSheets(g12p), g9: packSheets(g9p), area, perim, g, cf,
      cg12: packSheets(cg12), cg9: packSheets(cg9), t12: WO ? packSheets(g12p) : packSheets([...g12p, ...cg12]), t9: WO ? packSheets(g9p) : packSheets([...g9p, ...cg9]),
      rwCeil, anakLen, indLen, ceilBars, ceilA, notes, act, gy: GY(), wallOnly: WO, ceil: !WO, needD: needD(), iso, sealWall,
      nStop: outsA.filter(o => o.t !== 'saklar').length, nSak: outsA.filter(o => o.t === 'saklar').length, nAc };
  }

  // ---------- halaman ----------
  function titleBlock(p, C, code, title, note, num) {
    const x0 = 334, R = C.R;
    p.rect(8, 8, 404, 281, INK, 0.5); p.line(x0, 8, x0, 289, INK, 0.5);
    if (LOGO) p.add(`<image href="${LOGO}" x="${x0 + 6}" y="13" width="17" height="17" preserveAspectRatio="xMidYMid meet"/>`);
    p.text(x0 + 26, 21, 'PRATAMA BUILD', 3.6, BLUE, 'start', 700);
    p.text(x0 + 26, 25.6, '&amp; CONSTRUCTION', 3.0, BLUE, 'start', 600);
    p.text(x0 + 26, 29.6, 'BUILD · INTERIOR · ACOUSTIC', 1.9, GR, 'start', 500);
    p.text(x0 + 6, 37.5, 'Banjar Anyar, Kediri, Tabanan, Bali', 2.1, INK);
    p.line(x0, 42, 412, 42, INK, 0.3);
    p.text(x0 + 39, 50, 'PROYEK / PROJECT', 2.6, INK, 'middle', 700);
    p.line(x0, 54, 412, 54, INK, 0.3);
    p.text(x0 + 39, 64, esc(R.name || (C.wallOnly ? 'Dinding Kedap Suara' : 'Ruang Kedap Suara')).slice(0, 34), 3.6, INK, 'middle', 600);
    if (C.wallOnly) p.text(x0 + 39, 69.5, `Dinding ${C.act.map(k => k + ' ' + fmt(C.W8[k].w.len / 100) + ' m').join(' · ')} · tinggi ${fmt(R.H / 100)} m`, C.act.length > 2 ? 2.2 : 2.7, INK, 'middle');
    else p.text(x0 + 39, 69.5, `${fmt(R.W / 100)} × ${fmt(R.D / 100)} m · tinggi ${fmt(R.H / 100)} m`, 3.0, INK, 'middle');
    p.text(x0 + 39, 75, C.sy.nm + ' · standar PBC', 2.4, BLUE, 'middle', 600);
    let y = 84;
    const d = new Date(), tg = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
    [['DIGAMBAR / DRAWN BY', 'PBC — Pratama Build &amp; Construction'], ['TANGGAL / DATE', tg], ['STATUS', 'Ukuran final dicek ulang saat survei']].forEach(([k, v]) => {
      p.line(x0 + 4, y, 408, y, GR, 0.2); p.text(x0 + 5, y + 4, k, 2.0, INK, 'start', 700); p.text(x0 + 5, y + 8.2, v, 2.2, INK); y += 13;
    });
    p.line(x0, 126, 412, 126, INK, 0.3); p.text(x0 + 39, 133, 'GAMBAR / DRAWING', 2.8, INK, 'middle', 600); p.line(x0, 137, 412, 137, INK, 0.3);
    p.text(x0 + 5, 145, 'JUDUL HALAMAN / PAGE TITLE', 2.0, INK, 'start', 700);
    p.text(x0 + 5, 153, code, 4.6, INK, 'start', 500);
    title.forEach((ln, i) => p.text(x0 + 5, 159.5 + i * 5.6, ln, 4.2, INK, 'start', 500));
    p.line(x0, 176, 412, 176, INK, 0.3);
    p.text(x0 + 39, 182.5, code, 3.0, YEL, 'middle', 600);
    p.text(x0 + 39, 220, num, 30, INK, 'middle', 700);
    p.line(x0, 232, 412, 232, INK, 0.3);
    p.text(x0 + 5, 238.5, 'CATATAN / NOTE', 2.2, INK, 'start', 700);
    note.forEach((ln, i) => p.text(x0 + 5, 243.5 + i * 3.6, ln, 2.05, INK));
    p.text(x0 + 5, 284, 'SKALA / SCALE: SESUAI GAMBAR (A3)', 2.0, INK, 'start', 600);
  }
  const NOTE = ['Ruang di dalam ruang: rangka berdiri', 'sendiri, berjarak 2–3 cm dari dinding lama.', 'Sekrup gypsum hanya ke rangka,',
    'tidak boleh tembus ke dinding lama.', 'Semua pinggiran &amp; sambungan diberi', 'sealant akustik, tanpa celah.',
    'Sambungan lapis dalam &amp; luar tidak', 'boleh segaris (lapis luar digeser).', 'Dus stop kontak, saklar &amp; lampu', 'diberi kotak kedap di belakangnya.'];
  const NOTE_D = ['Rangka berdiri sendiri, berjarak 2–3 cm', 'dari dinding lama; tumpuan atas &amp; bawah', 'diberi karet peredam.', 'Sekrup gypsum hanya ke rangka,',
    'tidak boleh tembus ke dinding lama.', 'Semua pinggiran &amp; sambungan diberi', 'sealant akustik, tanpa celah.',
    'Sambungan lapis dalam &amp; luar tidak', 'boleh segaris (lapis luar digeser).', 'Dus stop kontak &amp; saklar diberi kotak kedap.'];
  const NOTE_S = NOTE_D.slice(0, 7).concat(['Ujung lembar gypsum selalu jatuh', 'di tiang rangka.', 'Dus stop kontak &amp; saklar diberi kotak kedap.']);
  const noteOf = C => C.wallOnly ? (C.gy && C.gy.std ? NOTE_S : NOTE_D) : NOTE;

  // symbol stop kontak / saklar / AC pada tampak
  function drawFixtures(p, w, X, Y, s, full) {
    w.outs.forEach(o => {
      p.rect(X(o.u - OUT_S / 2), Y(o.h + OUT_S / 2), OUT_S * s, OUT_S * s, BLUE, 0.35, '#ffffff');
      if (full) p.text(X(o.u), Y(o.h + OUT_S / 2) - 1, o.t === 'saklar' ? 'S' : 'SK', 1.8, BLUE, 'middle', 700);
    });
    w.ac.forEach(a => {
      p.rect(X(a.u - 40), Y(a.h + 28), 80 * s, 28 * s, BLUE, 0.3, 'none', '1.2 0.8');
      p.circ(X(a.u + 30), Y(a.h - 6), 3.25 * s + 0.3, BLUE, 0.35, '#ffffff');
      if (full) p.text(X(a.u), Y(a.h + 14), 'AC', 2.2, BLUE, 'middle', 700);
    });
  }
  function drawOps(p, w, X, Y, s, lbl) {
    w.ops.forEach(o => {
      p.rect(X(o.u0), Y(o.top), (o.u1 - o.u0) * s, (o.top - o.sill) * s, INK, 0.4, '#ffffff');
      if (lbl) p.text(X((o.u0 + o.u1) / 2), Y((o.sill + o.top) / 2), o.t === 'door' ? lbl[0] : lbl[1], 2.2, GR, 'middle');
    });
  }

  function pageWall(C, key, idx) {
    const { W8, sy, R } = C, H = R.H, { w, fr, gd, gl } = W8[key], L = w.len, SW = sy.SW;
    const p = new P();
    titleBlock(p, C, `K-2${String(idx).padStart(2, '0')}`, [w.name.toUpperCase(), 'RANGKA &amp; GYPSUM'], noteOf(C), `2.${idx}`);
    const n = pickScale(L, H, 128, 90), s = 10 / n;
    const cells = [[12, 14], [174, 14], [12, 150], [174, 150]];
    const gy = C.gy || GY();
    const titles = [['1', 'TAMPAK / ELEVATION'], ['2', sy.nm.toUpperCase()], ['3', gy.ruang ? 'GYPSUM LAPIS DALAM 12 mm' : gy.std ? 'GYPSUM 12 mm (1 LAPIS)' : 'GYPSUM 12 mm LAPIS 1'], ['4', gy.ruang ? 'GYPSUM LAPIS LUAR 9 mm' : 'GYPSUM 12 mm LAPIS 2']];
    cells.forEach(([cx, cy], i) => {
      if (i === 3 && !gy.b) return;
      viewLabel(p, cx + 2, cy + 8, titles[i][0], titles[i][1], '1 : ' + n);
      const bx = cx + 16, by = cy + 22 + H * s;
      const X = v => bx + v * s, Y = v => by - v * s;
      if (i === 0) {
        p.rect(X(0), Y(H), L * s, H * s, INK, 0.45);
        fr.m.forEach(b => { if (b.t === 'tiang') { p.line(X(b.x0), Y(b.y0), X(b.x0), Y(b.y1), GR, 0.15, '1 0.8'); p.line(X(b.x1), Y(b.y0), X(b.x1), Y(b.y1), GR, 0.15, '1 0.8'); } else p.line(X(b.x0), Y((b.y0 + b.y1) / 2), X(b.x1), Y((b.y0 + b.y1) / 2), GR, 0.15, '1 0.8'); });
        drawOps(p, w, X, Y, s, ['PINTU', 'JENDELA']);
        drawFixtures(p, w, X, Y, s, true);
        hchain(p, [0, L], Y(H) - 4, X);
        hchain(p, [0, ...w.ops.flatMap(o => [o.u0, o.u1]), L], Y(0) + 5, X, RED, false);
        const fx = [...w.outs.map(o => o.u), ...w.ac.map(a => a.u)];
        if (fx.length) hchain(p, [0, ...fx, L], Y(0) + 11, X, BLUE, false);
        vchain(p, [0, H, ...w.ops.flatMap(o => [o.sill, o.top]), ...w.outs.map(o => o.h), ...w.ac.map(a => a.h)], X(L) + 6, Y, RED, false);
      } else if (i === 1) {
        fr.m.forEach(b => p.rect(X(b.x0), Y(b.y1), (b.x1 - b.x0) * s, (b.y1 - b.y0) * s, INK, 0.22, b.t === 'tiang' ? '#F3E3C3' : '#E2C691'));
        drawFixtures(p, w, X, Y, s, false);
        const hy = 60;
        const xs = fr.m.filter(b => b.t === 'tiang' && b.y0 <= hy && b.y1 >= hy).flatMap(b => [b.x0, b.x1]);
        hchain(p, xs, Y(hy), X, RED, true, 1.9);
        vchain(p, [0, SW, ...fr.nog.flatMap(v => [v - SW / 2, v + SW / 2]), H - SW, H], X(L) + 6, Y, RED, false);
        p.text(X(0), Y(0) + 6, `Tiang as-ke-as 60 cm · nogging di ${fr.nog.join(' &amp; ')} cm · tiang ganda di ujung &amp; kusen`, 1.9, INK);
      } else {
        const G = i === 2 ? gd : gl, fill = i === 2 ? '#EEF3FA' : '#FFF8E5';
        G.sh.forEach(r => p.rect(X(r.x0) + 0.15, Y(r.y1) + 0.15, (r.x1 - r.x0) * s - 0.3, (r.y1 - r.y0) * s - 0.3, INK, 0.3, fill));
        drawOps(p, w, X, Y, s, ['bukaan pintu', 'bukaan jendela']);
        drawFixtures(p, w, X, Y, s, false);
        G.sh.forEach(r => {
          const cut = w.ops.some(o => r.x0 < o.u1 && r.x1 > o.u0 && r.y0 < o.top && r.y1 > o.sill);
          let cx_ = (r.x0 + r.x1) / 2, cy_ = (r.y0 + r.y1) / 2;
          const o = w.ops.find(o => r.x0 < o.u1 && r.x1 > o.u0 && r.y0 < o.top && r.y1 > o.sill);
          if (o) {
            const cand = [[r.x0, Math.max(r.y0, o.top), r.x1, r.y1], [r.x0, r.y0, r.x1, Math.min(r.y1, o.sill)], [r.x0, r.y0, Math.min(r.x1, o.u0), r.y1], [Math.max(r.x0, o.u1), r.y0, r.x1, r.y1]]
              .filter(c => c[2] - c[0] > 1 && c[3] - c[1] > 1).sort((a, b) => Math.min((b[2] - b[0]) * s / 14, (b[3] - b[1]) * s / 7) - Math.min((a[2] - a[0]) * s / 14, (a[3] - a[1]) * s / 7));
            if (cand.length) { cx_ = (cand[0][0] + cand[0][2]) / 2; cy_ = (cand[0][1] + cand[0][3]) / 2; }
          }
          const wmm = (r.x1 - r.x0) * s, hmm = (r.y1 - r.y0) * s;
          const lab = `${fmt(r.x1 - r.x0)}×${fmt(r.y1 - r.y0)}`;
          if (wmm < 12) { p.text(X(cx_), Y(cy_) - 0.6, fmt(r.x1 - r.x0) + '×', 1.9, INK, 'middle'); p.text(X(cx_), Y(cy_) + 1.8, fmt(r.y1 - r.y0), 1.9, INK, 'middle'); }
          else p.text(X(cx_), Y(cy_) + (hmm < 4 ? 0.8 : 0), lab, hmm < 4 ? 1.9 : 2.4, INK, 'middle', 500);
          if (cut && hmm > 6) p.text(X(cx_), Y(cy_) + 3.4, 'potong', 1.8, RED, 'middle');
        });
        hchain(p, [...G.cols.map(c => c[0]), L], Y(H) - 4, X);
        vchain(p, [...G.rows.map(r => r[0]), H], X(L) + 6, Y, RED, false);
        p.text(X(0), Y(0) + 6, i === 2 ? 'Kolom 120 cm dari kiri · sambungan mendatar di 120 cm' : 'Kolom digeser 60 cm · sambungan mendatar di 240 cm', 1.9, INK);
      }
    });
    return p.svg();
  }

  function planView(p, C, ox, oy, s) {
    const { R, sy } = C, X = v => ox + v * s, Z = v => oy + v * s, t = (sy.SD + 2.1) * s, gap = 2.5 * s, br = 15 * s;
    p.rect(X(0) - t - gap - br, Z(0) - t - gap - br, R.W * s + 2 * (t + gap + br), R.D * s + 2 * (t + gap + br), INK, 0.3, '#d9d9d9');
    p.rect(X(0) - t - gap, Z(0) - t - gap, R.W * s + 2 * (t + gap), R.D * s + 2 * (t + gap), INK, 0.2, '#ffffff');
    p.rect(X(0) - t, Z(0) - t, R.W * s + 2 * t, R.D * s + 2 * t, INK, 0.3, '#FCE7A8');
    p.rect(X(0), Z(0), R.W * s, R.D * s, INK, 0.35, '#ffffff');
    // bukaan (koordinat aplikasi)
    const S = getS();
    (S.ops || []).forEach(o => {
      const a = (o.pos - o.w / 2) * 100, b = (o.pos + o.w / 2) * 100, col = o.t === 'door' ? '#ffffff' : '#cfe4f7', T = t + gap + br + 0.4;
      if (o.wall === 'F') p.rect(X(a), Z(0) - T, (b - a) * s, T, INK, 0.25, col);
      if (o.wall === 'B') p.rect(X(a), Z(R.D), (b - a) * s, T, INK, 0.25, col);
      if (o.wall === 'L') p.rect(X(0) - T, Z(a), T, (b - a) * s, INK, 0.25, col);
      if (o.wall === 'R') p.rect(X(R.W), Z(a), T, (b - a) * s, INK, 0.25, col);
      if (o.t === 'door') {
        const r = (b - a) * s;
        if (o.wall === 'F') p.add(`<path d="M${X(a).toFixed(2)} ${Z(0).toFixed(2)} v${r.toFixed(2)} A${r.toFixed(2)} ${r.toFixed(2)} 0 0 0 ${X(b).toFixed(2)} ${Z(0).toFixed(2)}" fill="none" stroke="${GR}" stroke-width="0.2"/>`);
        if (o.wall === 'B') p.add(`<path d="M${X(a).toFixed(2)} ${Z(R.D).toFixed(2)} v${(-r).toFixed(2)} A${r.toFixed(2)} ${r.toFixed(2)} 0 0 1 ${X(b).toFixed(2)} ${Z(R.D).toFixed(2)}" fill="none" stroke="${GR}" stroke-width="0.2"/>`);
        if (o.wall === 'L') p.add(`<path d="M${X(0).toFixed(2)} ${Z(a).toFixed(2)} h${r.toFixed(2)} A${r.toFixed(2)} ${r.toFixed(2)} 0 0 1 ${X(0).toFixed(2)} ${Z(b).toFixed(2)}" fill="none" stroke="${GR}" stroke-width="0.2"/>`);
        if (o.wall === 'R') p.add(`<path d="M${X(R.W).toFixed(2)} ${Z(a).toFixed(2)} h${(-r).toFixed(2)} A${r.toFixed(2)} ${r.toFixed(2)} 0 0 0 ${X(R.W).toFixed(2)} ${Z(b).toFixed(2)}" fill="none" stroke="${GR}" stroke-width="0.2"/>`);
      }
    });
    // stop kontak / saklar / AC
    const pt = (wall, pos, off) => { const v = pos * 100; return wall === 'F' ? [X(v), Z(0) + off] : wall === 'B' ? [X(v), Z(R.D) - off] : wall === 'L' ? [X(0) + off, Z(v)] : [X(R.W) - off, Z(v)]; };
    K.outs.forEach(o => { const [x, y] = pt(o.wall, o.pos, 2.2); p.circ(x, y, 1.3, BLUE, 0.3, '#fff'); p.text(x, y + 0.7, o.t === 'saklar' ? 'S' : 'K', 1.5, BLUE, 'middle', 700); });
    K.ac.forEach(o => { const [x, y] = pt(o.wall, o.pos, 3); p.rect(x - 4, y - 1.6, 8, 3.2, BLUE, 0.3, '#fff', '1 0.6'); p.text(x, y + 0.8, 'AC', 1.6, BLUE, 'middle', 700); });
    R.lamps.forEach(l => { p.circ(X(l.x), Z(l.z), 1.8, '#c98a00', 0.35, '#fff3c4'); p.line(X(l.x) - 1.3, Z(l.z) - 1.3, X(l.x) + 1.3, Z(l.z) + 1.3, '#c98a00', 0.25); p.line(X(l.x) - 1.3, Z(l.z) + 1.3, X(l.x) + 1.3, Z(l.z) - 1.3, '#c98a00', 0.25); });
    const off = t + gap + br;
    p.text(X(R.W / 2), Z(0) - off - 2.5, 'A · DEPAN', 2.4, INK, 'middle', 700);
    p.text(X(R.W / 2), Z(R.D) + off + 4.5, 'C · BELAKANG', 2.4, INK, 'middle', 700);
    p.text(X(0) - off - 2.5, Z(R.D / 2), 'D · KIRI', 2.4, INK, 'middle', 700, -90);
    p.text(X(R.W) + off + 2.5, Z(R.D / 2), 'B · KANAN', 2.4, INK, 'middle', 700, 90);
    hchain(p, [0, R.W], Z(R.D) + off + 9, X, RED, false);
    vchain(p, [0, R.D].map(v => v), X(R.W) + off + 8, v => Z(R.D - v) , RED, false);
    p.text(X(R.W / 2), Z(R.D / 2) + 8, `${fmt(R.W / 100)} × ${fmt(R.D / 100)} m`, 3, GR, 'middle', 600);
    p.text(X(R.W / 2), Z(R.D / 2) + 12, `luas ${fmt(R.W * R.D / 10000)} m²`, 2.2, GR, 'middle');
  }

  function wallLayers(p, C, ox, oy) {
    // potongan horizontal lapisan dinding 1:5
    const { sy } = C, d = 2, y0 = oy, h = 40;
    let x = ox; const L = [];
    const part = (w, fill, lab) => { p.rect(x, y0, w * d, h, INK, 0.25, fill); L.push([x + w * d / 2, lab]); x += w * d; };
    part(15, '#d9d9d9', 'Dinding lama (bata)'); part(2.5, '#ffffff', 'Celah 2,5 cm (rangka tidak menempel)');
    const fx = x; part(sy.SD, '#FCE7A8', `${sy.nm} + rockwool 2 lapis`);
    p.rect(fx, y0 + 12, sy.SD * d, sy.SW * d, INK, 0.3, '#E2C691');
    const gy = C.gy || GY();
    if (gy.ruang) { part(1.2, '#BFD3EE', 'Gypsum akustik 12 mm (lapis dalam)'); part(0.9, '#9DBBE3', 'Gypsum akustik 9 mm (lapis luar)'); }
    else if (gy.std) part(1.2, '#BFD3EE', 'Gypsum akustik 12 mm (1 lapis)');
    else { part(1.2, '#BFD3EE', 'Gypsum akustik 12 mm (lapis 1)'); part(1.2, '#9DBBE3', 'Gypsum akustik 12 mm (lapis 2, sambungan selang-seling)'); }
    L.forEach(([px, t], i) => { const ty = y0 + h + 8 + i * 4.6; p.line(px, y0 + h, px, ty - 1.4, RED, 0.2); p.circ(px, y0 + h - 2, 0.6, RED, 0.2, RED); p.line(px, ty - 1.4, ox + 70, ty - 1.4, RED, 0.2); p.text(ox + 71, ty - 0.6, t, 2.2, RED); });
    hchain(p, [0, 15, 17.5, 17.5 + sy.SD, 17.5 + sy.SD + gy.a + gy.b], y0 - 3, v => ox + v * d, RED, true, 2);
  }

  // denah untuk mode dinding saja: hanya dinding terpilih yang diberi lapisan kedap
  function planWalls(p, C) {
    const { R, sy } = C, gy = C.gy, GT = gy.a + gy.b, T = GT + sy.SD + 2.5 + 15, W = R.W, D = R.D;
    const LAY = [[0, gy.b, '#9DBBE3'], [gy.b, GT, '#BFD3EE'], [GT, GT + sy.SD, '#FCE7A8'], [GT + sy.SD, GT + 2.5 + sy.SD, '#ffffff'], [GT + 2.5 + sy.SD, T, '#d9d9d9']].filter(l => l[1] - l[0] > 0.01);
    const tw = (k, u0, u1, t0, t1) => k === 'A' ? [u0, u1, -t1, -t0] : k === 'B' ? [W + t0, W + t1, u0, u1] : k === 'C' ? [W - u1, W - u0, D + t0, D + t1] : [-t1, -t0, D - u1, D - u0];
    const IN = { A: [0, 1], B: [-1, 0], C: [0, -1], D: [1, 0] };
    const rs = [];
    C.act.forEach(k => {
      const w = C.W8[k].w;
      LAY.forEach(([a, b, f]) => rs.push([tw(k, 0, w.len, a, b), INK, f]));
      w.ops.forEach(o => rs.push([tw(k, o.u0, o.u1, -0.2, T + 0.4), INK, o.t === 'door' ? '#ffffff' : '#cfe4f7']));
    });
    const xs = rs.flatMap(r => [r[0][0], r[0][1]]), zs = rs.flatMap(r => [r[0][2], r[0][3]]);
    if (C.needD) { xs.push(0, W); zs.push(0, D); }
    else { if (C.act.includes('A')) zs.push(60); if (C.act.includes('C')) zs.push(D - 60); }
    const mnx = Math.min(...xs), mxx = Math.max(...xs), mnz = Math.min(...zs), mxz = Math.max(...zs);
    const n = pickScale(mxx - mnx + 40, mxz - mnz + 40, 160, 150), s = 10 / n;
    const ox = 22 + (172 - (mxx - mnx) * s) / 2 - mnx * s, oy = 34 + (165 - (mxz - mnz) * s) / 2 - mnz * s;
    const X = v => ox + v * s, Z = v => oy + v * s;
    p.text(25, 21.2, '1 : ' + n, 2.1, GR);
    if (C.needD) p.rect(X(0), Z(0), W * s, D * s, GR, 0.2, 'none', '1.2 1');
    rs.forEach(([b, c, f]) => p.rect(X(b[0]), Z(b[2]), (b[1] - b[0]) * s, (b[3] - b[2]) * s, c, 0.25, f));
    const at = (k, u, t) => { const b = tw(k, u, u, t, t); return [X(b[0]), Z(b[2])]; };
    C.act.forEach(k => {
      const w = C.W8[k].w, [ix, iz] = IN[k];
      w.outs.forEach(o => { const [x, y] = at(k, o.u, 0); p.circ(x + ix * 2.2, y + iz * 2.2, 1.3, BLUE, 0.3, '#fff'); p.text(x + ix * 2.2, y + iz * 2.2 + 0.7, o.t === 'saklar' ? 'S' : 'K', 1.5, BLUE, 'middle', 700); });
      w.ac.forEach(o => { const [x, y] = at(k, o.u, 0); p.rect(x + ix * 3 - 4, y + iz * 3 - 1.6, 8, 3.2, BLUE, 0.3, '#fff', '1 0.6'); p.text(x + ix * 3, y + iz * 3 + 0.8, 'AC', 1.6, BLUE, 'middle', 700); });
      const [lx, ly] = at(k, w.len / 2, T), lab = `${k} · ${WNM[k].toUpperCase()}`;
      if (k === 'A') p.text(lx, ly - 3, lab, 2.4, INK, 'middle', 700);
      if (k === 'C') p.text(lx, ly + 5, lab, 2.4, INK, 'middle', 700);
      if (k === 'B') p.text(lx + 3, ly, lab, 2.4, INK, 'middle', 700, 90);
      if (k === 'D') p.text(lx - 3, ly, lab, 2.4, INK, 'middle', 700, -90);
      if (k === 'A') hchain(p, [0, W], Z(0) + 7, X, RED, false);
      if (k === 'C') hchain(p, [0, W], Z(D) - 7, X, RED, true);
      if (k === 'B') vchain(p, [0, D], X(W) - 7, v => Z(v), RED, true);
      if (k === 'D') vchain(p, [0, D], X(0) + 7, v => Z(v), RED, false);
    });
    if (!C.needD) { const k = C.act[0]; p.text(X(W / 2), k === 'A' ? Z(0) + 19 : Z(D) - 17, 'sisi dalam ruangan', 2.2, GR, 'middle', 600); }
  }

  function page1W(C) {
    const p = new P(), { R } = C;
    titleBlock(p, C, 'K-100', ['DENAH &amp; LAPISAN', 'DINDING KEDAP SUARA'], noteOf(C), '1.0');
    viewLabel(p, 14, 18, '1', 'DENAH / FLOOR PLAN', '');
    planWalls(p, C);
    let ly = 226;
    [['#FCE7A8', 'Dinding kedap (rangka + rockwool + 2 lapis gypsum)'], ['#d9d9d9', 'Dinding lama'], ['#cfe4f7', 'Jendela'], ['#ffffff', 'Pintu']].forEach(([f, t]) => { p.rect(20, ly - 2.4, 6, 3, INK, 0.25, f); p.text(28, ly, t, 2.2); ly += 4.6; });
    p.circ(23, ly - 1, 1.3, BLUE, 0.3, '#fff'); p.text(28, ly, 'K = stop kontak · S = saklar · AC = titik AC', 2.2);
    viewLabel(p, 206, 18, '2', 'LAPISAN DINDING / WALL BUILD-UP', '1 : 5');
    wallLayers(p, C, 214, 40);
    const tx = 206; let y = 130;
    p.text(tx, y, 'RINGKASAN PEKERJAAN', 2.8, INK, 'start', 700); y += 6;
    const rows = [['Dinding dikerjakan', C.act.map(k => `${k} (${WNM[k]}) ${fmt(C.W8[k].w.len / 100)} m`).join(' · ')],
      ['Tinggi dinding', `${fmt(R.H / 100)} m`],
      ['Luas dinding bersih', `${fmt(C.area / 10000)} m² (dikurangi pintu &amp; jendela)`],
      ['Sistem rangka', C.sy.nm + ', as-ke-as 60 cm'], ['Peredam', C.sy.rwlab],
      ['Paket', C.gy.std ? 'Standar — gypsum akustik 12 mm 1 lapis' : 'Premium — gypsum akustik 12 mm 2 lapis'],
      ['Tumpuan rangka', 'Karet peredam di atas &amp; bawah'], ['Plafon', 'Tidak termasuk pekerjaan ini'],
      ['Stop kontak / saklar', `${C.nStop} / ${C.nSak}`], ['Titik AC', `${C.nAc}`]];
    rows.forEach(([k, v], i) => { p.rect(tx, y, 118, 6.2, INK, 0.15, i % 2 ? '#F4F7FB' : '#fff'); p.text(tx + 2, y + 4.2, k, 2.2, INK, 'start', 600); p.text(tx + 44, y + 4.2, v, C.act.length > 2 && i === 0 ? 1.8 : 2.2); y += 6.2; });
    if (C.notes.length) { y += 6; p.text(tx, y, 'PERLU DICEK', 2.6, RED, 'start', 700); C.notes.slice(0, 6).forEach(t => { y += 4.4; p.text(tx, y, '• ' + esc(t).slice(0, 95), 1.9, RED); }); }
    return p.svg();
  }

  function page1(C) {
    if (C.wallOnly) return page1W(C);
    const p = new P(), { R } = C;
    titleBlock(p, C, 'K-100', ['DENAH &amp; LAPISAN', 'RUANG KEDAP SUARA'], NOTE, '1.0');
    viewLabel(p, 14, 18, '1', 'DENAH / FLOOR PLAN', '');
    const ext = 2 * (C.sy.SD + 2.1 + 2.5 + 15);
    const n = pickScale(R.W + ext, R.D + ext, 170, 160), s = 10 / n;
    p.text(25, 21.2, '1 : ' + n, 2.1, GR);
    planView(p, C, 28 + (170 - (R.W + ext) * s) / 2 + (C.sy.SD + 20) * s, 34 + (C.sy.SD + 20) * s, s);
    // legenda
    let ly = 222;
    [['#FCE7A8', 'Dinding kedap (rangka + rockwool + 2 lapis gypsum)'], ['#d9d9d9', 'Dinding lama'], ['#cfe4f7', 'Jendela'], ['#ffffff', 'Pintu']].forEach(([f, t]) => { p.rect(20, ly - 2.4, 6, 3, INK, 0.25, f); p.text(28, ly, t, 2.2); ly += 4.6; });
    p.circ(23, ly - 1, 1.3, BLUE, 0.3, '#fff'); p.text(28, ly, 'K = stop kontak · S = saklar · AC = titik AC', 2.2); ly += 4.6;
    p.circ(23, ly - 1, 1.6, '#c98a00', 0.3, '#fff3c4'); p.text(28, ly, 'Titik lampu plafon', 2.2);
    viewLabel(p, 206, 18, '2', 'LAPISAN DINDING / WALL BUILD-UP', '1 : 5');
    wallLayers(p, C, 214, 40);
    // ringkasan
    const tx = 206; let y = 130;
    p.text(tx, y, 'RINGKASAN RUANG', 2.8, INK, 'start', 700); y += 6;
    const rows = [['Ukuran dalam', `${fmt(R.W / 100)} × ${fmt(R.D / 100)} m, tinggi ${fmt(R.H / 100)} m`],
      ['Luas lantai / plafon', `${fmt(C.ceilA / 10000)} m²`],
      ['Luas dinding bersih', `${fmt(C.area / 10000)} m² (dikurangi pintu &amp; jendela)`],
      ['Sistem rangka', C.sy.nm + ', as-ke-as 60 cm'], ['Peredam', C.sy.rwlab],
      ['Gypsum', 'Akustik 12 mm (dalam) + 9 mm (luar)'],
      ['Plafon', 'Rangka 60 × 60 numpang di rangka dinding'],
      ['Penggantung plafon', K.top === 'dak' ? 'Hanger ke dak beton' : 'Hanger ke rangka atap'],
      ['Titik lampu', `${R.lamps.length} titik`], ['Stop kontak / saklar', `${K.outs.filter(o => o.t !== 'saklar').length} / ${K.outs.filter(o => o.t === 'saklar').length}`], ['Titik AC', `${K.ac.length}`]];
    rows.forEach(([k, v], i) => { p.rect(tx, y, 118, 6.2, INK, 0.15, i % 2 ? '#F4F7FB' : '#fff'); p.text(tx + 2, y + 4.2, k, 2.2, INK, 'start', 600); p.text(tx + 44, y + 4.2, v, 2.2); y += 6.2; });
    if (C.notes.length) { y += 6; p.text(tx, y, 'PERLU DICEK', 2.6, RED, 'start', 700); C.notes.slice(0, 6).forEach(t => { y += 4.4; p.text(tx, y, '• ' + esc(t).slice(0, 95), 1.9, RED); }); }
    return p.svg();
  }

  function ceilPlan(p, C, ox, oy, s, mode) {
    const { R, g, cf, sy } = C, X = v => ox + v * s, Z = v => oy + v * s;
    p.rect(X(0), Z(0), R.W * s, R.D * s, INK, 0.6);
    if (mode === 'frame') {
      cf.anak.forEach(x => p.rect(X(x) - 2.5 * s, Z(0), 5 * s, R.D * s, '#5E5E5E', 0.15, K.sys === 'kayu' ? '#F3E3C3' : '#E8EDF2'));
      cf.ind.forEach(z => p.rect(X(0), Z(z) - 2.5 * s, R.W * s, 5 * s, BLUE, 0.2, K.sys === 'kayu' ? '#E2C691' : '#BFD3EE'));
      cf.hang.forEach(h => { p.circ(X(h.x), Z(h.z), 1.3, RED, 0.3, '#fff'); p.line(X(h.x) - 0.9, Z(h.z) - 0.9, X(h.x) + 0.9, Z(h.z) + 0.9, RED, 0.25); p.line(X(h.x) - 0.9, Z(h.z) + 0.9, X(h.x) + 0.9, Z(h.z) - 0.9, RED, 0.25); });
      R.lamps.forEach(l => p.circ(X(l.x), Z(l.z), Math.max(1.2, 5 * s), '#c98a00', 0.35, '#fff3c4'));
      hchain(p, cf.anak, Z(0) - 4, X);
      vchain(p, [0, ...cf.ind, R.D], X(R.W) + 5, v => Z(v), RED, false);
    } else {
      const rs = mode === 'g12' ? g.g12 : g.g9, fill = mode === 'g12' ? '#EEF3FA' : '#FFF8E5';
      rs.forEach(r => {
        const full = (r.x1 - r.x0) > 239.5 && (r.z1 - r.z0) > 119.5;
        p.rect(X(r.x0) + 0.15, Z(r.z0) + 0.15, (r.x1 - r.x0) * s - 0.3, (r.z1 - r.z0) * s - 0.3, INK, 0.3, full ? fill : '#FBE3DA');
        const wmm = (r.x1 - r.x0) * s, cx = X((r.x0 + r.x1) / 2), cz = Z((r.z0 + r.z1) / 2);
        if (wmm < 12) { p.text(cx, cz - 0.6, fmt(r.x1 - r.x0) + '×', 1.9, INK, 'middle'); p.text(cx, cz + 1.8, fmt(r.z1 - r.z0), 1.9, INK, 'middle'); }
        else p.text(cx, cz + 0.8, `${fmt(r.x1 - r.x0)}×${fmt(r.z1 - r.z0)}${full ? ' utuh' : ''}`, 2.1, INK, 'middle', 500);
      });
      R.lamps.forEach(l => p.circ(X(l.x), Z(l.z), Math.max(1, 4.5 * s), RED, 0.3, '#ffffff'));
      hchain(p, [0, ...joints(rs, 'x0', 'x1', R.W), R.W], Z(0) - 4, X);
      vchain(p, [0, ...joints(rs, 'z0', 'z1', R.D), R.D], X(R.W) + 5, v => Z(v), RED, false);
    }
    p.text(X(0), Z(0) - 9.5, 'A · DEPAN', 1.9, GR);
  }

  function edgeDetail(p, C, x0, Yt) {
    const { sy } = C, KAYU = K.sys === 'kayu', d = 2, SD = sy.SD, SW = sy.SW, bot = Yt + 70;
    const old = x0 - (SD + 2.1 + 2.5 + 15) * d;
    p.rect(old, Yt - 52, 15 * d, bot - Yt + 52, INK, 0.3, '#d9d9d9');
    const fx = x0 - (SD + 2.1) * d, sf = fx + SD * d;
    p.rect(fx, Yt, SD * d, bot - Yt, INK, 0.3, '#FCE7A8');
    p.rect(fx, Yt, SD * d, SW * d, INK, 0.3, KAYU ? '#E2C691' : '#BFC7D0');
    const gt = 2.1 * d, gap = 0.5 * d, gw = 120;
    p.rect(sf, Yt, gw, 1.2 * d, INK, 0.3, '#BFD3EE'); p.rect(sf, Yt + 1.2 * d, gw, 0.9 * d, INK, 0.3, '#9DBBE3');
    const wy = Yt + gt + gap;
    p.rect(x0 - 2.1 * d, wy, 1.2 * d, bot - wy, INK, 0.3, '#BFD3EE'); p.rect(x0 - 0.9 * d, wy, 0.9 * d, bot - wy, INK, 0.3, '#9DBBE3');
    p.add(`<rect x="${sf.toFixed(2)}" y="${(Yt + gt).toFixed(2)}" width="${(2.1 * d).toFixed(2)}" height="${gap.toFixed(2)}" fill="${RED}"/>`);
    const ah = sy.ah * d, ay = Yt - ah;
    p.rect(fx, ay, sf - fx + gw, ah, INK, 0.35, KAYU ? '#E2C691' : '#BFC7D0');
    const ih = sy.ih * d, iw = sy.iw * d, rw = 5 * d, ixs = [sf + 18, sf + 18 + 60];
    ixs.forEach(ix => p.rect(ix, ay - ih, iw, ih, INK, 0.35, KAYU ? '#E2C691' : '#BFC7D0'));
    p.rect(sf, ay - rw, ixs[0] - sf, rw, INK, 0.25, '#FCE7A8'); p.rect(ixs[0] + iw, ay - rw, ixs[1] - ixs[0] - iw, rw, INK, 0.25, '#FCE7A8'); p.rect(ixs[1] + iw, ay - rw, sf + gw - ixs[1] - iw, rw, INK, 0.25, '#FCE7A8');
    const hx = ixs[1] + iw / 2;
    p.line(hx, ay - ih, hx, Yt - 60, INK, 0.5); p.rect(hx - 2.2, ay - ih - 10, 4.4, 4.4, INK, 0.3, '#555');
    const pts = [[[hx + 2.2, ay - ih - 8], 'Hanger + peredam karet (' + (K.top === 'dak' ? 'ke dak beton' : 'ke rangka atap') + ')'],
      [[ixs[1] + iw, ay - ih / 2], sy.induk + ' — jarak 60 cm'], [[sf + gw - 6, ay - rw / 2], 'Rockwool 50 mm D60 di atas rangka plafon'],
      [[sf + gw - 4, ay + ah / 2], sy.anak + ' — numpang di atas rangka dinding'], [[fx + SD * d / 2, Yt + SW * d / 2], 'Balok atas rangka dinding (tumpuan plafon)'],
      [[sf + gw, Yt + 0.6 * d], 'Gypsum akustik 12 mm (lapis dalam)'], [[sf + gw, Yt + 1.65 * d], 'Gypsum akustik 9 mm (lapis luar)'],
      [[sf + 2.1 * d, Yt + gt + gap / 2], 'Sealant akustik, celah ±5 mm'], [[fx + SD * d / 2, Yt + 24], 'Rangka dinding + rockwool'],
      [[x0 - 0.45 * d, Yt + 45], 'Gypsum dinding 12 + 9 mm (naik sampai bawah plafon)'], [[old + 15 * d / 2, Yt + 60], 'Dinding lama (bata)']];
    const lx = 248; let last = -1e9;
    pts.sort((a, b) => a[0][1] - b[0][1]).forEach(([[px, py], t]) => { const ty = Math.max(py, last + 5.4); last = ty; p.line(px, py, lx - 1.5, ty - 0.8, RED, 0.22); p.circ(px, py, 0.6, RED, 0.1, RED); p.text(lx, ty, t, 2.2, RED); });
  }

  function page3(C) {
    const p = new P(), { R } = C;
    titleBlock(p, C, 'K-301', ['PLAFON KEDAP SUARA', 'RANGKA &amp; LAPISAN'], ['Rangka plafon numpang di atas balok', 'atas rangka dinding (ruang dalam ruang),', 'dibantu hanger berperedam karet', 'tiap 120 cm di setiap balok induk.', 'Gypsum plafon dipasang dulu, gypsum', 'dinding naik sampai bawah plafon.', 'Ujung lembar gypsum selalu jatuh di', 'balok anak (jarak 60 cm).', 'Sambungan lapis 12 &amp; 9 mm digeser,', 'tidak boleh segaris.'], '3.0');
    const n = pickScale(R.W, R.D, 88, 88), s = 10 / n;
    const cols = [[14, '1', 'DENAH RANGKA PLAFON', 'frame'], [122, '2', 'GYPSUM PLAFON 12 mm (DALAM)', 'g12'], [226, '3', 'GYPSUM PLAFON 9 mm (LUAR)', 'g9']];
    cols.forEach(([x, num, t, m]) => { viewLabel(p, x, 18, num, t, '1 : ' + n); ceilPlan(p, C, x + 8, 38, s, m); });
    const ly = 38 + R.D * s + 10;
    [[K.sys === 'kayu' ? '#F3E3C3' : '#E8EDF2', C.sy.anak + ' — jarak 60 cm'], [K.sys === 'kayu' ? '#E2C691' : '#BFD3EE', C.sy.induk + ' — jarak 60 cm'], ['#ffffff', `Titik hanger (${C.cf.hang.length} titik)`], ['#fff3c4', `Titik lampu (${R.lamps.length})`]]
      .forEach(([f, t], i) => { p.rect(22, ly + i * 4.6 - 2.4, 6, 3, INK, 0.3, f); p.text(30, ly + i * 4.6, t, 2.1); });
    p.text(130, ly, 'Lembar 120 × 240 utuh sebanyak mungkin; potongan sisa lurus.', 2.0); p.text(234, ly, 'Mulai dari sudut berlawanan — sambungan tidak segaris.', 2.0);
    const top = Math.max(ly + 26, 152);
    viewLabel(p, 14, top, '4', 'DETAIL PERTEMUAN PLAFON – DINDING / CEILING EDGE', '1 : 5');
    edgeDetail(p, C, 112, Math.min(top + 62, 214));
    return p.svg();
  }

  function section(p, C, ox, oy, s) {
    const { R, sy, cf } = C, KAYU = K.sys === 'kayu', L = R.W, H = R.H, X = v => ox + v * s, Y = v => oy - v * s, tw = 15;
    p.rect(X(-tw - 12), Y(0), (L + 2 * tw + 24) * s, 3, INK, 0.3, '#d9d9d9');
    const top = K.top === 'dak' ? H + 65 : H + 30;
    [-tw - 12, L + 12].forEach(xa => p.rect(X(xa), Y(top), tw * s, top * s, INK, 0.3, '#d9d9d9'));
    [-sy.SD - 2.1, L].forEach(xa => p.rect(X(xa), Y(H), (sy.SD + 2.1) * s, H * s, INK, 0.25, '#FCE7A8'));
    p.rect(X(0), Y(H + 2.1), L * s, 2.1 * s + 0.2, INK, 0.25, '#BFD3EE');
    p.rect(X(-sy.SD - 2.1), Y(H + 2.1 + sy.ah), (L + 2 * sy.SD + 4.2) * s, sy.ah * s, INK, 0.2, KAYU ? '#E2C691' : '#BFC7D0');
    p.rect(X(0), Y(H + 2.1 + sy.ah + 5), L * s, 5 * s, INK, 0.2, '#FCE7A8');
    const hx = [...new Set(cf.hang.map(h => h.x))];
    for (let x = 30; x <= L - 29.5; x += 60) p.rect(X(x - sy.iw / 2), Y(H + 2.1 + sy.ah + sy.ih), sy.iw * s, sy.ih * s, INK, 0.25, KAYU ? '#E2C691' : '#BFC7D0');
    const yi = H + 2.1 + sy.ah + sy.ih;
    if (K.top === 'dak') {
      p.rect(X(-tw - 12), Y(top), (L + 2 * tw + 24) * s, 12 * s, INK, 0.35, '#c4c4c4');
      hx.forEach(x => { p.line(X(x), Y(top - 12), X(x), Y(yi), INK, 0.45); p.rect(X(x) - 1, Y(top - 12) - 0.2, 2, 1.2, INK, 0.2, '#555'); });
      p.text(X(L / 2), Y(top) - 2, 'Dak beton', 2.3, INK, 'middle', 600);
      p.text(X(L / 2), Y(H - 20), 'Hanger + dynabolt ke dak · peredam karet', 2.2, RED, 'middle');
      vchain(p, [0, H, top - 12], X(L + tw + 12) + 6, Y, RED, false);
    } else {
      const ridge = top + Math.max(80, L * 0.35), l0 = X(-tw - 12), r0 = X(L + tw + 12), mx = X(L / 2);
      p.add(`<path d="M${(l0 - 6).toFixed(2)} ${Y(top).toFixed(2)} L${mx.toFixed(2)} ${Y(ridge).toFixed(2)} L${(r0 + 6).toFixed(2)} ${Y(top).toFixed(2)}" fill="none" stroke="${INK}" stroke-width="0.6"/>`);
      p.line(l0, Y(top), r0, Y(top), INK, 0.5); p.line(mx, Y(top), mx, Y(ridge), INK, 0.4);
      hx.forEach(x => p.line(X(x), Y(top), X(x), Y(yi), INK, 0.45));
      p.text(mx, Y(ridge) - 2.5, 'Rangka atap (kuda-kuda)', 2.3, INK, 'middle', 600);
      p.text(X(L / 2), Y(H - 20), 'Hanger ke batang tarik kuda-kuda · peredam karet', 2.2, RED, 'middle');
      vchain(p, [0, H, top], X(L + tw + 12) + 6, Y, RED, false);
    }
    hchain(p, [0, L], Y(0) + 8, X, RED, false);
    p.text(X(L / 2), Y(H / 2), `Ruang ${fmt(R.W)} × ${fmt(R.D)} · tinggi bersih ${fmt(R.H)}`, 2.2, GR, 'middle');
  }

  // potongan tegak satu dinding (mode dinding saja), skala ~1:15
  function sectionWall(p, C, ox, oy, s) {
    const { R, sy } = C, H = R.H, SD = sy.SD, SW = sy.SW, KAYU = K.sys === 'kayu';
    const gy = C.gy, GT = gy.a + gy.b, F = 17.5 + SD + GT, X = v => ox + v * s, Y = v => oy - v * s;
    p.rect(X(-8), Y(0), (F + 68) * s, 10 * s, INK, 0.3, '#d9d9d9');
    p.rect(X(-8), Y(H + 12), (F + 68) * s, 12 * s, INK, 0.3, '#c4c4c4');
    p.rect(X(0), Y(H), 15 * s, H * s, INK, 0.3, '#d9d9d9');
    p.rect(X(17.5), Y(H), SD * s, H * s, INK, 0.3, '#FCE7A8');
    p.rect(X(17.5), Y(SW), SD * s, SW * s, INK, 0.3, KAYU ? '#E2C691' : '#BFC7D0');
    p.rect(X(17.5), Y(H), SD * s, SW * s, INK, 0.3, KAYU ? '#E2C691' : '#BFC7D0');
    p.add(`<rect x="${X(17.5).toFixed(2)}" y="${(Y(0) - 0.5).toFixed(2)}" width="${(SD * s).toFixed(2)}" height="0.5" fill="${RED}"/>`);
    p.add(`<rect x="${X(17.5).toFixed(2)}" y="${Y(H).toFixed(2)}" width="${(SD * s).toFixed(2)}" height="0.5" fill="${RED}"/>`);
    p.rect(X(17.5 + SD), Y(H - 0.5), gy.a * s, (H - 1) * s, INK, 0.25, '#BFD3EE');
    if (gy.b) p.rect(X(17.5 + SD + gy.a), Y(H - 0.5), gy.b * s, (H - 1) * s, INK, 0.25, '#9DBBE3');
    [[0, 0.5], [H - 0.5, H]].forEach(([a, b]) => p.add(`<rect x="${X(17.5 + SD).toFixed(2)}" y="${Y(b).toFixed(2)}" width="${(GT * s).toFixed(2)}" height="${Math.max(0.4, (b - a) * s).toFixed(2)}" fill="${RED}"/>`));
    hchain(p, [0, 15, 17.5, 17.5 + SD, F], Y(H + 12) - 4, X, RED, true, 1.8);
    vchain(p, [0, H], X(F + 60), Y, RED, false);
    p.text(X(F + 30), Y(H / 2), 'sisi dalam', 2.0, GR, 'middle', 600, -90);
    const pts = [[[X(F + 20), Y(H + 6)], 'Plafon / dak existing'], [[X(17.5 + SD / 2), Y(H) + 0.3], 'Karet peredam + sealant (tumpuan atas)'],
      [[X(17.5 + SD / 2), Y(H - SW / 2)], 'Balok atas rangka'], [[X(7.5), Y(H * 0.7)], 'Dinding lama (bata)'],
      [[X(16.2), Y(H * 0.6)], 'Celah 2,5 cm (rangka tidak menempel)'], [[X(17.5 + SD / 2), Y(H * 0.5)], sy.nm + ' + ' + sy.rwlab],
      ...(gy.b ? [[[X(17.5 + SD + 0.6), Y(H * 0.4)], 'Gypsum akustik 12 mm (lapis 1)'], [[X(17.5 + SD + gy.a + gy.b / 2), Y(H * 0.3)], 'Gypsum akustik 12 mm (lapis 2)']] : [[[X(17.5 + SD + 0.6), Y(H * 0.4)], 'Gypsum akustik 12 mm (1 lapis)']]),
      [[X(17.5 + SD + 1), Y(0.3)], 'Sealant akustik di tepi bawah'], [[X(17.5 + SD / 2), Y(SW / 2)], 'Balok bawah rangka'],
      [[X(17.5 + SD / 2), Y(0) - 0.3], 'Karet peredam (tumpuan bawah)'], [[X(F + 30), Y(-5)], 'Lantai existing']];
    const lx = X(F + 68) + 6; let last = -1e9;
    pts.sort((a, b) => a[0][1] - b[0][1]).forEach(([[px, py], t]) => { const ty = Math.max(py, last + 5.2); last = ty; p.line(px, py, lx - 1.5, ty - 0.8, RED, 0.2); p.circ(px, py, 0.5, RED, 0.1, RED); p.text(lx, ty, t, 2.1, RED); });
  }

  function page4W(C) {
    const p = new P(), { R, sy } = C, kayu = K.sys === 'kayu';
    titleBlock(p, C, 'K-301', ['POTONGAN &amp;', 'KEBUTUHAN MATERIAL'], ['Jumlah material sudah termasuk sisa', 'potong (dihitung dari pola potong).', 'Plafon tidak termasuk pekerjaan ini.', 'Tinggi dinding diukur ulang saat survei.', 'Harga dihitung terpisah dari', 'Database Harga Material PBC.'], '3.0');
    const n = pickScale(17.5 + sy.SD + C.gy.a + C.gy.b + 76, R.H + 34, 62, 222), s = 10 / n;
    viewLabel(p, 14, 18, '1', 'POTONGAN DINDING / WALL SECTION', '1 : ' + n);
    sectionWall(p, C, 22, 40 + (R.H + 12) * s, s);
    const tx = 168, ty = 24;
    viewLabel(p, tx - 2, 18, '2', 'KEBUTUHAN MATERIAL', '');
    p.text(tx, ty + 8, `DINDING ${fmt(C.area / 10000)} m² · ${C.act.length} bidang · tinggi ${fmt(R.H / 100)} m`, 2.4, INK, 'start', 700);
    const cw = [62, 36, 64]; const xs = [tx]; cw.forEach(c => xs.push(xs[xs.length - 1] + c));
    const rows = [
      [sy.mat, `${C.cut.bars.length} ${sy.bar}`, `${C.cut.pcs.length} potongan rangka dinding`],
      [kayu ? 'Rockwool 50 mm D60' : 'Rockwool 50 mm D60 (lapis 1)', `${C.rwPer * (kayu ? 2 : 1)} lbr 60×120`, kayu ? '2 lapis × ' + C.rwPer + ' lembar' : C.rwPer + ' lembar'],
      ...(kayu ? [] : [['Rockwool 25 mm D60 (lapis 2)', `${C.rwPer} lbr 60×120`, 'Rongga kanal C 7,5 cm']]),
      ...(C.gy.b ? [['Gypsum akustik 12 mm (lapis 1)', `${C.t12} lbr 120×240`, 'Sisa potong dipakai ulang'], ['Gypsum akustik 12 mm (lapis 2)', `${C.t9} lbr 120×240`, 'Sambungan selang-seling dgn lapis 1']]
        : [['Gypsum akustik 12 mm (1 lapis)', `${C.t12} lbr 120×240`, 'Sisa potong dipakai ulang']]),
      ['Karet peredam tumpuan rangka', `${fmt(C.iso / 100)} m'`, 'Di bawah balok bawah &amp; atas balok atas'],
      ['Sealant akustik', `${C.sealWall} tube`, 'Keliling tiap dinding, 2 lapis (±12 m/tube)'],
      ['Kotak kedap stop kontak / saklar', `${C.nStop + C.nSak} buah`, 'Di belakang dus dinding'],
      ['Kompon + tape, sealer, cat', `${fmt(C.area / 10000)} m²`, 'Cat dasar + cat finish 2 lapis']];
    let y = ty + 12;
    p.rect(tx, y, xs[3] - tx, 6.2, INK, 0.25, BLUE);
    ['Material', 'Jumlah', 'Keterangan'].forEach((h, j) => p.text(xs[j] + 2, y + 4.3, h, 2.2, '#fff', 'start', 600)); y += 6.2;
    rows.forEach((r, i) => { p.rect(tx, y, xs[3] - tx, 6.6, INK, 0.15, i % 2 ? '#F4F7FB' : '#fff'); r.forEach((v, j) => p.text(xs[j] + 1.6, y + 4.5, v, 1.95, INK, 'start', j === 0 ? 600 : 400)); y += 6.6; });
    xs.forEach(x => p.line(x, ty + 12, x, y, INK, 0.2));
    return p.svg();
  }

  function page4(C) {
    if (C.wallOnly) return page4W(C);
    const p = new P(), { R, sy } = C;
    titleBlock(p, C, 'K-401', ['POTONGAN &amp;', 'KEBUTUHAN MATERIAL'], ['Jumlah material sudah termasuk sisa', 'potong (dihitung dari pola potong).', 'Jarak plafon ke dak / rangka atap', 'diukur ulang saat survei.', 'Harga dihitung terpisah dari', 'Database Harga Material PBC.'], '4.0');
    const top = (K.top === 'dak' ? R.H + 65 : R.H + 30 + Math.max(80, R.W * 0.35));
    const n = pickScale(R.W + 70, top + 15, 300, 95), s = 10 / n;
    viewLabel(p, 14, 18, '1', 'POTONGAN RUANG — ' + (K.top === 'dak' ? 'PLAFON KE DAK BETON' : 'PLAFON KE RANGKA ATAP'), '1 : ' + n);
    section(p, C, 14 + (316 - R.W * s) / 2, 30 + top * s, s);
    const tx = 16, ty = 30 + top * s + 16;
    p.text(tx, ty, `KEBUTUHAN MATERIAL — DINDING ${fmt(C.area / 10000)} m² · PLAFON ${fmt(C.ceilA / 10000)} m²`, 2.6, INK, 'start', 700);
    const cw = [104, 62, 140]; const xs = [tx]; cw.forEach(c => xs.push(xs[xs.length - 1] + c));
    const kayu = K.sys === 'kayu';
    const rows = [
      [sy.mat + ' (rangka dinding)', `${C.cut.bars.length} ${sy.bar}`, `${C.cut.pcs.length} potongan · tiang, pelat, nogging, kusen`],
      [sy.induk + ' (plafon)', kayu ? `${C.ceilBars.bars.length} ${sy.bar} (bersama anak)` : `${fmt(C.indLen / 100)} m'`, `${C.cf.ind.length} baris × ${fmt(R.W)} cm`],
      [sy.anak + ' (plafon)', kayu ? 'termasuk di atas' : `${fmt(C.anakLen / 100)} m'`, `${C.cf.anak.length} baris × ${fmt(R.D)} cm`],
      ['Hanger + peredam karet', `${C.cf.hang.length} titik`, 'Tiap 120 cm di setiap balok induk'],
      [kayu ? 'Rockwool 50 mm D60 (dinding)' : 'Rockwool 50 mm D60 (dinding lapis 1)', `${C.rwPer * (kayu ? 2 : 1)} lembar 60 × 120`, kayu ? '2 lapis × ' + C.rwPer + ' lembar' : C.rwPer + ' lembar'],
      ...(kayu ? [] : [['Rockwool 25 mm D60 (dinding lapis 2)', `${C.rwPer} lembar 60 × 120`, 'Rongga kanal C 7,5 cm']]),
      ['Rockwool 50 mm D60 (plafon)', `${C.rwCeil} lembar 60 × 120`, 'Di atas balok anak, di antara balok induk'],
      ['Gypsum akustik 12 mm', `${C.t12} lembar 120 × 240`, `Lapis dalam dinding + plafon (sisa potongan dipakai ulang)`],
      ['Gypsum akustik 9 mm', `${C.t9} lembar 120 × 240`, `Lapis luar dinding + plafon (sisa potongan dipakai ulang)`],
      ['Sealant akustik', `${Math.ceil((2 * C.perim * 2 + 4 * R.H * 2 + 2 * (R.W + R.D) * 2) / 1200)} tube`, 'Keliling dinding, sudut &amp; plafon, 2 lapis (±12 m per tube)'],
      ['Kotak kedap lampu / stop kontak / saklar', `${R.lamps.length + K.outs.length} buah`, `${R.lamps.length} lampu · ${K.outs.length} dus dinding`],
      ['Kompon + tape, sealer, cat dasar, cat finish', `${fmt((C.area + C.ceilA) / 10000)} m²`, 'Dinding + plafon']];
    let y = ty + 4;
    p.rect(tx, y, xs[3] - tx, 6.2, INK, 0.25, BLUE);
    ['Material', 'Jumlah', 'Keterangan'].forEach((h, j) => p.text(xs[j] + 2, y + 4.3, h, 2.3, '#fff', 'start', 600)); y += 6.2;
    rows.forEach((r, i) => { p.rect(tx, y, xs[3] - tx, 6.2, INK, 0.15, i % 2 ? '#F4F7FB' : '#fff'); r.forEach((v, j) => p.text(xs[j] + 2, y + 4.3, v, 2.2, INK, 'start', j === 0 ? 600 : 400)); y += 6.2; });
    xs.forEach(x => p.line(x, ty + 4, x, y, INK, 0.2));
    return p.svg();
  }

  function pages(C) {
    if (C.wallOnly) return [page1(C), ...C.act.map((k, i) => pageWall(C, k, i + 1)), page4(C)];
    return [page1(C), ...['A', 'B', 'C', 'D'].map((k, i) => pageWall(C, k, i + 1)), page3(C), page4(C)];
  }
  function pageNames(C) {
    if (C.wallOnly) return ['1.0 · Denah &amp; lapisan', ...C.act.map((k, i) => `2.${i + 1} · Dinding ${k} (${WNM[k]})`), '3.0 · Potongan &amp; material'];
    return ['1.0 · Denah &amp; lapisan', '2.1 · Dinding A (depan)', '2.2 · Dinding B (kanan)', '2.3 · Dinding C (belakang)', '2.4 · Dinding D (kiri)', '3.0 · Plafon', '4.0 · Potongan &amp; material'];
  }
  const wrap = body => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 297" width="420mm" height="297mm"><rect width="420" height="297" fill="#fff"/>${body}</svg>`;

  // ---------- UI ----------
  const $ = id => document.getElementById(id);
  const wallOpts = v => [['F', 'A · Depan'], ['R', 'B · Kanan'], ['B', 'C · Belakang'], ['L', 'D · Kiri']].filter(([k]) => k === v || actWalls().some(a => WAPP[a] === k)).map(([k, t]) => `<option value="${k}" ${v === k ? 'selected' : ''}>${t}</option>`).join('');
  const num = (v, d) => { v = parseFloat(String(v).replace(',', '.')); return isFinite(v) ? v : d; };

  function renderCard() {
    const c = $('kedapCard'); if (!c) return;
    const row = (kind, o, i) => {
      if (kind === 'lamps') return `<div class="oprow kd" data-g="lamps" data-i="${i}"><div><label>Lampu ${i + 1}</label><select data-k="auto"><option value="1" ${o.auto ? 'selected' : ''}>Tengah plafon</option><option value="0" ${!o.auto ? 'selected' : ''}>Posisi sendiri</option></select></div><div><label>Dari dinding kiri (m)</label><input data-k="x" inputmode="decimal" value="${o.auto ? '' : o.x}" ${o.auto ? 'disabled' : ''}></div><div><label>Dari dinding depan (m)</label><input data-k="z" inputmode="decimal" value="${o.auto ? '' : o.z}" ${o.auto ? 'disabled' : ''}></div><div></div><div></div><div></div><button class="x" data-del>×</button></div>`;
      if (kind === 'outs') return `<div class="oprow kd" data-g="outs" data-i="${i}"><div><label>Jenis</label><select data-k="t"><option value="stop" ${o.t !== 'saklar' ? 'selected' : ''}>Stop kontak</option><option value="saklar" ${o.t === 'saklar' ? 'selected' : ''}>Saklar</option></select></div><div><label>Dinding</label><select data-k="wall">${wallOpts(o.wall)}</select></div><div><label>Jarak (m)</label><input data-k="pos" inputmode="decimal" value="${o.pos}"></div><div><label>Tinggi (m)</label><input data-k="h" inputmode="decimal" value="${o.h}"></div><div></div><div></div><button class="x" data-del>×</button></div>`;
      return `<div class="oprow kd" data-g="ac" data-i="${i}"><div><label>AC ${i + 1}</label><select data-k="wall">${wallOpts(o.wall)}</select></div><div><label>Jarak (m)</label><input data-k="pos" inputmode="decimal" value="${o.pos}"></div><div><label>Tinggi bawah unit (m)</label><input data-k="h" inputmode="decimal" value="${o.h}"></div><div></div><div></div><div></div><button class="x" data-del>×</button></div>`;
    };
    c.innerHTML = `<div class="num">KEDAP SUARA</div><h2>Gambar kerja kedap suara</h2>
      <p class="sub">Ukuran ruang, pintu dan jendela diambil dari isian di atas. Jarak titik diukur sama seperti jendela/pintu: dari sudut kiri (dinding depan/belakang) atau dari dinding depan (dinding kiri/kanan), ke tengah titik.</p>
      <label>Jenis pekerjaan</label><div class="chips" style="margin-bottom:10px">${[['ruang', 'Ruangan penuh'], ['dinding', 'Dinding saja']].map(([k, t]) => `<button class="chip seri ${(K.job || 'ruang') === k ? 'on' : ''}" data-job="${k}">${t}</button>`).join('')}</div>
      ${wallMode() ? `<label>Dinding yang dikerjakan (boleh lebih dari satu)</label><div class="chips" style="margin-bottom:6px">${KEYS.map(k => `<button class="chip seri ${actWalls().includes(k) ? 'on' : ''}" data-ws="${k}">${k} · ${WNM[k][0].toUpperCase() + WNM[k].slice(1)}</button>`).join('')}</div>
      <p class="note" style="margin:0 0 12px">${wallHint()}</p>
      <label>Paket untuk gambar kerja</label><div class="chips" style="margin-bottom:10px">${[['std', 'Standar · gypsum 12 mm 1 lapis'], ['prem', 'Premium · gypsum 12 mm 2 lapis']].map(([k, t]) => `<button class="chip seri ${(K.pkt || 'prem') === k ? 'on' : ''}" data-pkt="${k}">${t}</button>`).join('')}</div>` : ''}
      <label>Sistem rangka</label><div class="chips" style="margin-bottom:10px">${[['kayu', 'Kayu 5/10'], ['kanalc', 'Kanal C75']].map(([k, t]) => `<button class="chip seri ${K.sys === k ? 'on' : ''}" data-sys="${k}">${t}</button>`).join('')}</div>
      ${wallMode() ? '' : `<label>Plafon digantung ke</label><div class="chips" style="margin-bottom:10px">${[['dak', 'Dak beton'], ['atap', 'Rangka atap']].map(([k, t]) => `<button class="chip seri ${K.top === k ? 'on' : ''}" data-top="${k}">${t}</button>`).join('')}</div>
      <h3>Titik lampu plafon</h3><div class="ops">${K.lamps.map((o, i) => row('lamps', o, i)).join('') || '<p class="note">Belum ada titik lampu.</p>'}<button class="btn ghost sm" data-add="lamps">+ Titik lampu</button></div>`}
      <h3>Stop kontak &amp; saklar</h3><div class="ops">${K.outs.map((o, i) => row('outs', o, i)).join('') || '<p class="note">Belum ada.</p>'}<button class="btn ghost sm" data-add="outs">+ Stop kontak / saklar</button></div>
      <h3>Titik AC</h3><div class="ops">${K.ac.map((o, i) => row('ac', o, i)).join('') || '<p class="note">Belum ada.</p>'}<button class="btn ghost sm" data-add="ac">+ Titik AC</button></div>
      <button class="btn" id="kdGo">Buat gambar kerja</button>`;
    c.querySelectorAll('[data-sys]').forEach(b => b.onclick = () => { readK(); K.sys = b.dataset.sys; save(); renderCard(); });
    c.querySelectorAll('[data-top]').forEach(b => b.onclick = () => { readK(); K.top = b.dataset.top; save(); renderCard(); });
    c.querySelectorAll('[data-pkt]').forEach(b => b.onclick = () => { readK(); K.pkt = b.dataset.pkt; save(); renderCard(); $('kedapOut').innerHTML = ''; });
    c.querySelectorAll('[data-job]').forEach(b => b.onclick = () => { readK(); K.job = b.dataset.job; save(); renderCard(); bodyFlags(); $('kedapOut').innerHTML = ''; });
    c.querySelectorAll('[data-ws]').forEach(b => b.onclick = () => {
      readK(); const k = b.dataset.ws, a = actWalls();
      K.wsel = a.includes(k) ? (a.length > 1 ? a.filter(x => x !== k) : a) : KEYS.filter(x => x === k || a.includes(x));
      const first = WAPP[K.wsel[0]];
      [K.outs, K.ac].forEach(l => l.forEach(o => { if (!K.wsel.some(x => WAPP[x] === o.wall)) o.wall = first; }));
      save(); renderCard(); bodyFlags(); $('kedapOut').innerHTML = '';
    });
    c.querySelectorAll('[data-add]').forEach(b => b.onclick = () => {
      readK(); const g = b.dataset.add;
      if (g === 'lamps') K.lamps.push({ auto: 0, x: 1, z: 1 });
      const w0 = wallMode() ? WAPP[actWalls()[0]] : null;
      if (g === 'outs') K.outs.push({ t: 'stop', wall: w0 || 'F', pos: 0.5, h: 0.3 });
      if (g === 'ac') K.ac.push({ wall: w0 || 'B', pos: 1.5, h: 2.2 });
      save(); renderCard();
    });
    c.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { readK(); const r = b.closest('.oprow'); K[r.dataset.g].splice(+r.dataset.i, 1); save(); renderCard(); });
    c.querySelectorAll('select[data-k="auto"]').forEach(s => s.onchange = () => { readK(); renderCard(); });
    $('kdGo').onclick = () => { readK(); build(); setTimeout(() => $('kedapOut').scrollIntoView({ behavior: 'smooth' }), 60); };
  }
  function wallHint() {
    const a = actWalls(), ac = a.filter(k => k === 'A' || k === 'C'), bd = a.filter(k => k === 'B' || k === 'D');
    let t;
    if (!bd.length) t = 'Isi <b>Lebar</b> = panjang dinding dan <b>Tinggi</b> = tinggi dinding di bagian atas. Isian Panjang disembunyikan karena tidak dipakai.';
    else if (!ac.length) t = 'Isi <b>Panjang</b> = panjang dinding dan <b>Tinggi</b> = tinggi dinding di bagian atas.';
    else t = `Dinding ${ac.join(' &amp; ')} memakai isian <b>Lebar</b>, dinding ${bd.join(' &amp; ')} memakai isian <b>Panjang</b>.`;
    return t + ' Pintu, jendela, stop kontak dan AC hanya dihitung di dinding yang dipilih. Plafon tidak ikut dikerjakan.';
  }
  function bodyFlags() { document.body.classList.toggle('kdnoD', MODE === 'kedap' && wallMode() && !needD()); }
  function readK() {
    document.querySelectorAll('#kedapCard .oprow.kd').forEach(r => {
      const g = r.dataset.g, i = +r.dataset.i, o = K[g][i], v = k => { const e = r.querySelector(`[data-k="${k}"]`); return e ? e.value : null; };
      if (!o) return;
      if (g === 'lamps') { o.auto = v('auto') === '1' ? 1 : 0; if (!o.auto) { o.x = Math.max(0, num(v('x'), o.x || 1)); o.z = Math.max(0, num(v('z'), o.z || 1)); } }
      else { o.wall = v('wall'); o.pos = Math.max(0, num(v('pos'), o.pos)); o.h = Math.max(0, num(v('h'), o.h)); if (g === 'outs') o.t = v('t'); }
    });
    save();
  }

  let LAST = null;
  function build() {
    try { if (typeof window.readInput === 'function') window.readInput(); } catch (e) {}
    const C = compute(); const pg = pages(C); LAST = { C, pg };
    const out = $('kedapOut');
    const names = pageNames(C);
    const head = C.wallOnly ? `Gambar kerja dinding · ${C.act.map(k => `${k} ${fmt(C.W8[k].w.len / 100)} m`).join(' + ')} · tinggi ${fmt(C.R.H / 100)} m` : `Gambar kerja · ${fmt(C.R.W / 100)} × ${fmt(C.R.D / 100)} × ${fmt(C.R.H / 100)} m`;
    out.innerHTML = `<section class="card"><div class="num">HASIL</div><h2>${head}</h2>
      <p class="sub">${C.sy.nm} · ${C.wallOnly ? (C.gy.b ? `${C.t12 + C.t9} lembar gypsum 12 mm (2 lapis)` : `${C.t12} lembar gypsum 12 mm (1 lapis)`) : `${C.t12} lembar gypsum 12 mm · ${C.t9} lembar gypsum 9 mm`} · ${C.cut.bars.length} ${C.sy.bar} rangka dinding</p>
      ${C.notes.length ? `<div class="prob"><b>Perlu dicek</b><span>${C.notes.map(esc).join('<br>')}</span></div>` : ''}
      <h3>Animasi 3D tahapan pemasangan</h3><div id="kd3d"></div>
      <button class="btn" id="kdPdf" style="margin-top:14px">Unduh PDF gambar kerja (A3)</button>
      ${pg.map((s, i) => `<h3>${names[i]}</h3><div class="svgbox" style="padding:0">${wrap(s).replace('width="420mm" height="297mm"', '')}</div>`).join('')}</section>`;
    $('kdPdf').onclick = () => pdf($('kdPdf'));
    try { if (window.PBCKedap3D) window.PBCKedap3D.mount($('kd3d'), C, { sys: K.sys, top: K.top, finish: K.finish || 'putih', onFinish: f => { K.finish = f; save(); } }); } catch (e) { $('kd3d').innerHTML = '<p class="note">3D gagal dimuat: ' + esc(e.message || e) + '</p>'; }
  }

  async function svgToJpeg(svg, wpx) {
    const img = new Image(); const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    await new Promise((ok, no) => { img.onload = ok; img.onerror = no; img.src = url; });
    const cv = document.createElement('canvas'); cv.width = wpx; cv.height = Math.round(wpx * 297 / 420);
    const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(img, 0, 0, cv.width, cv.height);
    URL.revokeObjectURL(url); return cv.toDataURL('image/jpeg', 0.92);
  }
  async function pdf(btn) {
    if (!LAST) return; const t = btn.textContent; btn.textContent = 'Menyiapkan PDF…'; btn.disabled = true;
    try {
      await window.loadJS('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
      const { jsPDF } = window.jspdf, doc = new jsPDF({ unit: 'mm', format: 'a3', orientation: 'landscape' });
      for (let i = 0; i < LAST.pg.length; i++) { if (i) doc.addPage('a3', 'landscape'); doc.addImage(await svgToJpeg(wrap(LAST.pg[i]), 3300), 'JPEG', 0, 0, 420, 297); }
      const R = LAST.C.R, CC = LAST.C, nm = ('PBC-Kedap-Suara-' + (R.name || (CC.wallOnly ? 'Dinding-' + CC.act.map(k => fmt(CC.W8[k].w.len / 100)).join('-') + 'x' + fmt(R.H / 100) : `${fmt(R.W / 100)}x${fmt(R.D / 100)}`)) + '-' + new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10)).replace(/[^\w\- ]+/g, '').replace(/\s+/g, '-') + '.pdf';
      const blob = doc.output('blob');
      if (typeof window.saveFile === 'function') await window.saveFile(nm, blob); else doc.save(nm);
    } catch (e) { alert('PDF gagal dibuat: ' + (e && e.message || e)); }
    btn.textContent = t; btn.disabled = false;
  }

  function setMode(m) {
    MODE = m; try { localStorage.setItem('pbcak_mode', m); } catch (e) {}
    document.querySelectorAll('#kdTabs button').forEach(b => b.classList.toggle('on', b.dataset.m === m));
    const k = m === 'kedap';
    document.body.classList.toggle('kdmode', k);
    $('kedapCard').style.display = k ? '' : 'none'; $('kedapOut').style.display = k ? '' : 'none';
    if (k) renderCard();
    bodyFlags();
  }

  function init() {
    const main = document.querySelector('main'); if (!main || $('kdTabs')) return;
    const st = document.createElement('style');
    // mode kedap: sembunyikan bagian khusus acoustic treatment (fungsi ruang, lantai, keluhan, panel, bass trap, tombol analisis)
    st.textContent = 'body.kdmode #ugCard,body.kdmode #out,body.kdmode #inputCard>:nth-child(7),body.kdmode #inputCard>:nth-child(8),body.kdmode #inputCard>:nth-child(n+11){display:none!important}body.kdnoD #inputCard .field:has(#i_D){display:none!important}';
    document.head.appendChild(st);
    const tabs = document.createElement('div'); tabs.id = 'kdTabs'; tabs.className = 'tabs'; tabs.style.margin = '0 0 12px';
    tabs.innerHTML = '<button data-m="akustik">Acoustic Treatment</button><button data-m="kedap">Kedap Suara</button>';
    main.insertBefore(tabs, main.firstChild);
    tabs.querySelectorAll('button').forEach(b => { b.style.fontSize = '14px'; b.style.padding = '9px 16px'; b.onclick = () => setMode(b.dataset.m); });
    const card = document.createElement('section'); card.className = 'card'; card.id = 'kedapCard';
    const out = document.createElement('div'); out.id = 'kedapOut';
    const ic = $('inputCard'); ic.parentNode.insertBefore(card, ic.nextSibling); card.parentNode.insertBefore(out, card.nextSibling);
    fetch('pbc-mark.png').then(r => r.ok ? r.blob() : null).then(b => { if (!b) return; const fr = new FileReader(); fr.onload = () => { LOGO = fr.result; }; fr.readAsDataURL(b); }).catch(() => {});
    setMode(MODE);
  }
  window.PBCKedap = { lib: { P, hchain, vchain, viewLabel, pickScale, fmt, esc, logo: () => LOGO, RED, BLUE, YEL, INK, GR, FONT }, compute, pages, wrap, K: () => K, setK: v => { K = Object.assign(K, v); }, build, init };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
