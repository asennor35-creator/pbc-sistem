/* PBC Acoustic — penataan estetik posisi panel setelah analisis.
   Aturan (tidak mengubah jumlah, ukuran, model, tinggi, maupun panel di titik akustik penting):
   1. Kelompok panel "pengisi" (fill / flutter / band) digeser ke TENGAH bidang dinding kosong tempatnya berada
      (di antara sudut, pintu, jendela, bass trap, lemari/ranjang), supaya jarak kiri-kanan sama.
   2. Panel di titik akustik (titik pantul, belakang kepala, depan/belakang pendengar) tidak digeser.
   3. Dinding berhadapan (kiri–kanan, depan–belakang) dibuat simetris bila keduanya muat di posisi yang sama.
   4. Jarak bebas minimal 10 cm dari kusen pintu/jendela, bass trap, perabot dan panel lain. */
(function () {
  'use strict';
  const FIXED = ['refl', 'head', 'front', 'rear', 'behind', 'bg', 'face'];
  const CLR = 0.10, EDGE = 0.15, EPS = 1e-6;

  function trapSpan(R, w, it) {
    const c = { L: [0, 2], R: [1, 3], F: [0, 1], B: [2, 3] }[w];
    if (!c.includes(it.corner)) return null;
    const start = (w === 'L' && it.corner === 0) || (w === 'R' && it.corner === 1) || (w === 'F' && it.corner === 0) || (w === 'B' && it.corner === 2);
    const L = R.len[w];
    return start ? [0, it.leg] : [L - it.leg, L];
  }

  function freeSegs(R, w, yA, yB, skip) {
    const L = R.len[w]; let seg = [[EDGE, L - EDGE]];
    const cut = (a, b) => { seg = seg.flatMap(([x, y]) => (b <= x || a >= y) ? [[x, y]] : [[x, a], [b, y]].filter(([p, q]) => q - p > 0.05)); };
    const band = (s, h) => yB > s - 0.03 && yA < s + h + 0.03;
    (R.ops || []).filter(o => o.wall === w).forEach(o => { const s = o.t === 'door' ? 0 : o.sill; if (band(s, o.h)) cut(o.pos - o.w / 2 - CLR, o.pos + o.w / 2 + CLR); });
    (R.blk || []).filter(o => o.wall === w).forEach(o => { if (band(o.sill || 0, o.h)) cut(o.pos - o.w / 2 - CLR, o.pos + o.w / 2 + CLR); });
    R.items.forEach(it => {
      if (it.t === 'trap') { const sp = trapSpan(R, w, it); if (sp) cut(sp[0] - CLR, sp[1] + CLR); return; }
      if ((it.t === 'panel' || it.t === 'diff') && it.wall === w && !skip.includes(it) && band(it.y0, it.h)) cut(it.pos - it.w / 2 - CLR, it.pos + it.w / 2 + CLR);
    });
    return seg;
  }

  function plan(R) {
    const out = {};
    ['F', 'B', 'L', 'R'].forEach(w => {
      const pans = R.items.filter(it => it.t === 'panel' && it.wall === w);
      const groups = {};
      pans.forEach(it => { const k = it.gid != null ? 'g' + it.gid : 'p' + pans.indexOf(it); (groups[k] = groups[k] || []).push(it); });
      out[w] = Object.values(groups).filter(g => !g.some(it => FIXED.includes(it.role) || it.sub)).map(g => {
        const x0 = Math.min(...g.map(it => it.pos - it.w / 2)), x1 = Math.max(...g.map(it => it.pos + it.w / 2));
        const yA = Math.min(...g.map(it => it.y0)), yB = Math.max(...g.map(it => it.y0 + it.h)), c = (x0 + x1) / 2, half = (x1 - x0) / 2;
        const segs = freeSegs(R, w, yA, yB, g);
        const seg = segs.find(([a, b]) => c >= a - EPS && c <= b + EPS && b - a >= 2 * half - EPS) || segs.filter(([a, b]) => b - a >= 2 * half - EPS).sort((p, q) => Math.abs((p[0] + p[1]) / 2 - c) - Math.abs((q[0] + q[1]) / 2 - c))[0];
        return { g, c, half, segs, target: seg ? (seg[0] + seg[1]) / 2 : c };
      });
    });
    return out;
  }
  const fits = (G, c) => G.segs.some(([a, b]) => c - G.half >= a - EPS && c + G.half <= b + EPS);

  function apply(R) {
    if (!R || !R.items) return R;
    try {
      const P = plan(R);
      // simetri dinding berhadapan (koordinat pos kiri–kanan sama-sama diukur dari dinding depan; depan–belakang dari sudut kiri)
      [['L', 'R'], ['F', 'B']].forEach(([a, b]) => {
        P[a].forEach(Ga => {
          const Gb = P[b].find(G => Math.abs(G.c - Ga.c) < 0.03 && Math.abs(G.half - Ga.half) < 0.01);
          if (!Gb) return;
          if (fits(Gb, Ga.target)) Gb.target = Ga.target; else if (fits(Ga, Gb.target)) Ga.target = Gb.target;
        });
      });
      Object.values(P).forEach(list => list.forEach(G => {
        const d = Math.round((G.target - G.c) * 100) / 100;
        if (Math.abs(d) < 0.02 || !fits(G, G.c + d)) return;
        G.g.forEach(it => { it.pos = Math.round((it.pos + d) * 1000) / 1000; });
      }));
      R.estetik = 1;
    } catch (e) { /* bila gagal, posisi asli tetap dipakai */ }
    return R;
  }
  window.PBCEstetik = apply;
})();
