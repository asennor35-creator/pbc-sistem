/* PBC Acoustic Treatment — set gambar kerja A3 (gaya sama dengan Kedap Suara) dari hasil analisis (RES).
   Memakai helper gambar dari kedap.js (PBCKedap.lib) dan data global aplikasi: RES, S, trapsOn, detailSVG, PM, TM, CM, lang. */
(function () {
  'use strict';
  const K = () => window.PBCKedap.lib;
  const WN = { F: 'Dinding depan', R: 'Dinding kanan', B: 'Dinding belakang', L: 'Dinding kiri' };
  const ORG = { F: 'sudut kiri', B: 'sudut kiri', L: 'dinding depan', R: 'dinding depan' };
  const cm = v => Math.round(v * 1000) / 10;
  const nm = it => { try { const m = (PM[it.m] || TM[it.m] || CM[it.m]); return m ? (m.id || m[lang] || it.m) : it.m; } catch (e) { return it.m; } };

  function title(p, code, lines, note, num) {
    const { RED, BLUE, YEL, INK, GR, esc, fmt } = K(), x0 = 334, LOGO = K().logo();
    p.rect(8, 8, 404, 281, INK, 0.5); p.line(x0, 8, x0, 289, INK, 0.5);
    if (LOGO) p.add(`<image href="${LOGO}" x="${x0 + 6}" y="13" width="17" height="17"/>`);
    p.text(x0 + 26, 21, 'PRATAMA BUILD', 3.6, BLUE, 'start', 700); p.text(x0 + 26, 25.6, '&amp; CONSTRUCTION', 3.0, BLUE, 'start', 600);
    p.text(x0 + 26, 29.6, 'BUILD · INTERIOR · ACOUSTIC', 1.9, GR, 'start', 500); p.text(x0 + 6, 37.5, 'Banjar Anyar, Kediri, Tabanan, Bali', 2.1, INK);
    p.line(x0, 42, 412, 42, INK, 0.3); p.text(x0 + 39, 50, 'PROYEK / PROJECT', 2.6, INK, 'middle', 700); p.line(x0, 54, 412, 54, INK, 0.3);
    p.text(x0 + 39, 64, esc((S.name || '').trim() || 'Acoustic treatment').slice(0, 34), 3.6, INK, 'middle', 600);
    p.text(x0 + 39, 69.5, `${fmt(RES.Wf)} × ${fmt(RES.D)} m · tinggi ${fmt(RES.H)} m`, 3.0, INK, 'middle');
    p.text(x0 + 39, 75, 'Acoustic treatment · PBC Acoustic', 2.4, BLUE, 'middle', 600);
    const d = new Date(), tg = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
    let y = 84;
    [['DIGAMBAR / DRAWN BY', 'PBC — Pratama Build &amp; Construction'], ['TANGGAL / DATE', tg], ['STATUS', 'Ukuran final dicek ulang saat survei']].forEach(([k, v]) => { p.line(x0 + 4, y, 408, y, GR, 0.2); p.text(x0 + 5, y + 4, k, 2.0, INK, 'start', 700); p.text(x0 + 5, y + 8.2, v, 2.2, INK); y += 13; });
    p.line(x0, 126, 412, 126, INK, 0.3); p.text(x0 + 39, 133, 'GAMBAR / DRAWING', 2.8, INK, 'middle', 600); p.line(x0, 137, 412, 137, INK, 0.3);
    p.text(x0 + 5, 145, 'JUDUL HALAMAN / PAGE TITLE', 2.0, INK, 'start', 700); p.text(x0 + 5, 153, code, 4.6, INK, 'start', 500);
    lines.forEach((ln, i) => p.text(x0 + 5, 159.5 + i * 5.6, ln, 4.2, INK, 'start', 500));
    p.line(x0, 176, 412, 176, INK, 0.3); p.text(x0 + 39, 182.5, code, 3.0, YEL, 'middle', 600); p.text(x0 + 39, 220, num, 30, INK, 'middle', 700);
    p.line(x0, 232, 412, 232, INK, 0.3); p.text(x0 + 5, 238.5, 'CATATAN / NOTE', 2.2, INK, 'start', 700);
    note.forEach((ln, i) => p.text(x0 + 5, 243.5 + i * 3.6, ln, 2.05, INK)); p.text(x0 + 5, 284, 'SKALA / SCALE: SESUAI GAMBAR (A3)', 2.0, INK, 'start', 600);
  }
  const NOTE = ['Semua ukuran dalam cm, diukur dari', 'permukaan dinding jadi &amp; lantai jadi.', 'Ukur ulang di lokasi sebelum', 'memotong &amp; mengebor.', 'Panel digantung dengan klip multiplex;', 'klip disekrup ke dinding pakai fisher.', 'Cek jalur kabel/pipa sebelum mengebor.'];
  const COL = it => { try { return itemCol(it); } catch (e) { return '#d6c7a8'; } };

  function wallItems(w) {
    const L = RES.len[w], out = [];
    RES.items.filter(it => it.t === 'panel' && it.wall === w).forEach(it => out.push({ k: 'panel', code: it.code, u0: cm(it.pos - it.w / 2), u1: cm(it.pos + it.w / 2), y0: cm(it.y0), y1: cm(it.y0 + it.h), it }));
    let tr = []; try { tr = trapsOn(w); } catch (e) {}
    const trs = RES.items.filter(it => it.t === 'trap');
    tr.forEach((r, i) => { const it = trs.find(t => { const c = { L: [0, 2], R: [1, 3], F: [0, 1], B: [2, 3] }[w]; return c.includes(t.corner) && Math.abs(cm(t.leg) - cm(r[1] - r[0])) < 1; }) || trs[0]; out.push({ k: 'trap', code: it ? it.code : 'BT', u0: cm(r[0]), u1: cm(r[1]), y0: 0, y1: cm(it && it.h ? Math.min(it.h, RES.H) : RES.H), it }); });
    const ops = (RES.ops || S.ops || []).filter(o => o.wall === w).map(o => ({ t: o.t, u0: cm(o.pos - o.w / 2), u1: cm(o.pos + o.w / 2), y0: cm(o.t === 'door' ? 0 : o.sill), y1: cm((o.t === 'door' ? 0 : o.sill) + o.h) }));
    return { L: cm(L), out, ops };
  }

  function pageWall(w, idx) {
    const { P, hchain, vchain, viewLabel, pickScale, RED, BLUE, INK, GR, fmt } = K(), p = new P();
    const { L, out, ops } = wallItems(w), H = cm(RES.H);
    title(p, `AT-2${String(idx).padStart(2, '0')}`, [WN[w].toUpperCase(), 'POSISI PANEL'], NOTE, `2.${idx}`);
    const n = pickScale(L, H, 280, 92), s = 10 / n;
    const views = [[14, 16, '1', 'TAMPAK &amp; POSISI PANEL'], [14, 152, '2', 'TITIK KLIP &amp; SEKRUP (FISHER)']];
    views.forEach(([vx, vy, num, t], vi) => {
      viewLabel(p, vx, vy + 6, num, t, '1 : ' + n);
      const bx = vx + 16 + (300 - L * s) / 2, by = vy + 22 + H * s, X = v => bx + v * s, Y = v => by - v * s;
      p.rect(X(0), Y(H), L * s, H * s, INK, 0.5, '#F7F8FA');
      p.line(X(0) - 4, Y(0), X(L) + 4, Y(0), INK, 0.6);
      ops.forEach(o => { p.rect(X(o.u0), Y(o.y1), (o.u1 - o.u0) * s, (o.y1 - o.y0) * s, INK, 0.35, o.t === 'door' ? '#E6D3BF' : '#D7E9F7'); p.text(X((o.u0 + o.u1) / 2), Y((o.y0 + o.y1) / 2), o.t === 'door' ? 'pintu' : 'jendela', 2.1, GR, 'middle'); });
      out.forEach(o => {
        p.rect(X(o.u0), Y(o.y1), (o.u1 - o.u0) * s, (o.y1 - o.y0) * s, INK, 0.35, vi ? '#ffffff' : COL(o.it));
        if (!vi) { p.text(X((o.u0 + o.u1) / 2), Y((o.y0 + o.y1) / 2) - 0.6, o.code, 2.8, o.k === 'trap' ? '#fff' : BLUE, 'middle', 700); p.text(X((o.u0 + o.u1) / 2), Y((o.y0 + o.y1) / 2) + 3, `${fmt(o.u1 - o.u0)}×${fmt(o.y1 - o.y0)}`, 2.1, o.k === 'trap' ? '#fff' : INK, 'middle'); }
        else if (o.k === 'panel') {
          // klip gantung di 1/4 tinggi dari atas panel, sekrup: 10 cm dari ujung + tengah bila > 80
          const ky = o.y1 - Math.min(15, (o.y1 - o.y0) / 4), kx0 = o.u0 + 5, kx1 = o.u1 - 5;
          p.rect(X(kx0), Y(ky + 2.5), (kx1 - kx0) * s, 5 * s, BLUE, 0.3, '#DCE6F8');
          const sx = [o.u0 + 10, o.u1 - 10]; if (o.u1 - o.u0 > 80) sx.splice(1, 0, (o.u0 + o.u1) / 2);
          sx.forEach(x => { p.circ(X(x), Y(ky), 0.9, RED, 0.3, '#fff'); p.line(X(x) - 0.6, Y(ky), X(x) + 0.6, Y(ky), RED, 0.25); });
          p.text(X((o.u0 + o.u1) / 2), Y(o.y0) - 1.5, o.code, 2.2, BLUE, 'middle', 700);
          hchain(p, [o.u0, ...sx, o.u1], Y(o.y1) - 2.2, X, RED, true, 1.8);
          vchain(p, [o.y0, ky, o.y1], X(o.u1) + 3, Y, RED, false, 1.8);
        } else { p.text(X((o.u0 + o.u1) / 2), Y(H / 2), o.code, 2.2, INK, 'middle', 700); p.text(X((o.u0 + o.u1) / 2), Y(H / 2) - 3.5, 'bass trap', 1.9, GR, 'middle'); }
      });
      if (!vi) {
        hchain(p, [0, ...out.flatMap(o => [o.u0, o.u1]), L], Y(0) + 5, X, RED, false);
        hchain(p, [0, ...ops.flatMap(o => [o.u0, o.u1]), L], Y(0) + 11, X, GR, false);
        hchain(p, [0, L], Y(0) + 17, X, INK, false);
        const pan = out.filter(o => o.k === 'panel');
        vchain(p, [0, H, ...pan.flatMap(o => [o.y0, o.y1])], X(L) + 7, Y, RED, false);
        p.text(X(0), Y(0) + 23, `← ${ORG[w]} · jarak dari ${ORG[w]} &amp; dari lantai jadi`, 2.0, GR);
      } else p.text(X(0), Y(0) + 6, 'Klip multiplex 1,5 cm sepanjang lebar panel (−10 cm). Titik sekrup + fisher: 10 cm dari ujung klip, tambah 1 di tengah bila panel > 80 cm.', 2.0, INK);
    });
    return p.svg();
  }

  function pagePlan() {
    const { P, hchain, vchain, viewLabel, pickScale, RED, BLUE, INK, GR, fmt, esc } = K(), p = new P();
    title(p, 'AT-100', ['DENAH &amp; RINGKASAN', 'ACOUSTIC TREATMENT'], NOTE, '1.0');
    const W = cm(RES.Wf), D = cm(RES.D);
    const n = pickScale(W + 60, D + 60, 175, 175), s = 10 / n, ox = 30 + (175 - W * s) / 2, oz = 36, X = v => ox + v * s, Z = v => oz + v * s;
    viewLabel(p, 14, 18, '1', 'DENAH POSISI PANEL', '1 : ' + n);
    p.rect(X(0) - 2, Z(0) - 2, W * s + 4, D * s + 4, INK, 0.3, '#2b2f3a'); p.rect(X(0), Z(0), W * s, D * s, INK, 0.3, '#ffffff');
    (S.ops || []).forEach(o => { const a = cm(o.pos - o.w / 2), b = cm(o.pos + o.w / 2), c = o.t === 'door' ? '#ffffff' : '#cfe4f7';
      if (o.wall === 'F') p.rect(X(a), Z(0) - 2.2, (b - a) * s, 2.4, INK, 0.2, c); if (o.wall === 'B') p.rect(X(a), Z(D) - 0.2, (b - a) * s, 2.4, INK, 0.2, c);
      if (o.wall === 'L') p.rect(X(0) - 2.2, Z(a), 2.4, (b - a) * s, INK, 0.2, c); if (o.wall === 'R') p.rect(X(W) - 0.2, Z(a), 2.4, (b - a) * s, INK, 0.2, c); });
    RES.items.forEach(it => {
      if (it.t === 'panel') { const a = cm(it.pos - it.w / 2), b = cm(it.pos + it.w / 2), t = Math.max(1.2, cm(it.d || 0.07) * s);
        if (it.wall === 'F') p.rect(X(a), Z(0), (b - a) * s, t, INK, 0.2, COL(it)); if (it.wall === 'B') p.rect(X(a), Z(D) - t, (b - a) * s, t, INK, 0.2, COL(it));
        if (it.wall === 'L') p.rect(X(0), Z(a), t, (b - a) * s, INK, 0.2, COL(it)); if (it.wall === 'R') p.rect(X(W) - t, Z(a), t, (b - a) * s, INK, 0.2, COL(it));
        const cx = it.wall === 'L' ? X(0) + 5 : it.wall === 'R' ? X(W) - 5 : X(cm(it.pos)), cz = it.wall === 'F' ? Z(0) + 5 : it.wall === 'B' ? Z(D) - 3 : Z(cm(it.pos));
        p.text(cx, cz, it.code, 2.2, BLUE, 'middle', 700); }
      if (it.t === 'trap') { const a = cm(it.leg) * s, c = it.corner, i = c % 2 ? -1 : 1, l = c < 2 ? 1 : -1, dx = c % 2 ? X(W) : X(0), dz = c < 2 ? Z(0) : Z(D);
        p.add(`<polygon points="${dx},${dz} ${dx + i * a},${dz} ${dx},${dz + l * a}" fill="${COL(it)}" stroke="${INK}" stroke-width="0.25"/>`); p.text(dx + i * a * 0.32, dz + l * a * 0.32 + 0.8, it.code, 2, '#fff', 'middle', 700); }
      if (it.t === 'ceil') { p.rect(X(cm(it.x - it.w / 2)), Z(cm(it.z - it.d / 2)), cm(it.w) * s, cm(it.d) * s, GR, 0.3, 'none', '1.2 0.8'); p.text(X(cm(it.x)), Z(cm(it.z)) + 0.8, it.code, 2.2, GR, 'middle', 700); }
    });
    p.text(X(W / 2), Z(0) - 4, 'DEPAN', 2.3, INK, 'middle', 700); p.text(X(W / 2), Z(D) + 6, 'BELAKANG', 2.3, INK, 'middle', 700);
    p.text(X(0) - 4, Z(D / 2), 'KIRI', 2.3, INK, 'middle', 700, -90); p.text(X(W) + 4, Z(D / 2), 'KANAN', 2.3, INK, 'middle', 700, 90);
    const pw = w => RES.items.filter(it => it.t === 'panel' && it.wall === w).flatMap(it => [cm(it.pos - it.w / 2), cm(it.pos + it.w / 2)]);
    hchain(p, [0, ...pw('F'), W], Z(0) - 8, X, RED, true); hchain(p, [0, ...pw('B'), W], Z(D) + 11, X, RED, false);
    vchain(p, [0, ...pw('L'), D], X(0) - 9, Z, RED, true); vchain(p, [0, ...pw('R'), D], X(W) + 10, Z, RED, false);
    hchain(p, [0, W], Z(D) + 17, X, INK, false);
    p.text(30, Z(D) + 26, 'Garis putus-putus = panel plafon (cloud). Segitiga di sudut = bass trap.', 2.1, GR);
    // ringkasan
    const tx = 206; let y = 24;
    p.text(tx, y, 'DAFTAR PANEL', 2.8, INK, 'start', 700); y += 4;
    const rows = RES.items.map(it => [it.code, it.t === 'trap' ? 'Bass trap' : it.t === 'ceil' ? 'Panel plafon' : 'Panel dinding', esc(String(nm(it))).slice(0, 26),
      it.t === 'trap' ? `kaki ${fmt(cm(it.leg))} · tinggi ${fmt(cm(Math.min(it.h || RES.H, RES.H)))}` : it.t === 'ceil' ? `${fmt(cm(it.w))}×${fmt(cm(it.d))}, turun ${fmt(cm(it.drop || 0.2))}` : `${fmt(cm(it.w))}×${fmt(cm(it.h))}, bawah ${fmt(cm(it.y0))}`,
      it.t === 'panel' ? WN[it.wall] : it.t === 'ceil' ? 'Plafon' : 'Sudut']);
    const xs = [tx, tx + 14, tx + 38, tx + 76, tx + 108, tx + 124];
    p.rect(tx, y, 118, 6, INK, 0.2, BLUE); ['Kode', 'Jenis', 'Model', 'Ukuran (cm)', 'Letak'].forEach((h, j) => p.text(xs[j] + 1.5, y + 4.1, h, 2.1, '#fff', 'start', 600)); y += 6;
    rows.forEach((r, i) => { p.rect(tx, y, 118, 5.6, INK, 0.12, i % 2 ? '#F4F7FB' : '#fff'); r.forEach((v, j) => p.text(xs[j] + 1.5, y + 3.9, v, j === 3 ? 1.75 : 1.95, INK, 'start', j ? 400 : 700)); y += 5.6; });
    return p.svg();
  }

  function pageDetail() {
    const { P, viewLabel, INK, GR, esc } = K(), p = new P();
    title(p, 'AT-301', ['DETAIL KONSTRUKSI', 'PANEL &amp; BASS TRAP'], ['Ukuran &amp; lapisan mengikuti model', 'yang dipilih di aplikasi.', 'Kain dibungkus rapi, sudut dilipat,', 'dikancing staples di belakang.', 'Rockwool tidak boleh terekspos.'], '3.0');
    const models = [...new Set(RES.items.map(it => it.m))];
    let k = 0;
    const wrapT = (t, n) => { const o = []; let l = ''; String(t).split(' ').forEach(w => { if ((l + ' ' + w).trim().length > n) { o.push(l.trim()); l = w; } else l += ' ' + w; }); if (l.trim()) o.push(l.trim()); return o; };
    models.forEach(m => {
      const it = RES.items.find(i => i.m === m);
      const col = k % 2, row = Math.floor(k / 2); if (row > 2) return;
      const x = 14 + col * 160, y = 14 + row * 92;
      viewLabel(p, x, y + 6, String(k + 1), esc(String(nm(it))).toUpperCase().slice(0, 40), 'skala gambar');
      let calls = [];
      if (it.t === 'ceil') {
        // potongan cloud gantung (digambar sendiri)
        const s2 = 0.72, X = v => x + 8 + v * s2, Y = v => y + 22 + v * s2, w = cm(it.w), dr = cm(it.drop || 0.2), th = cm(it.h || 0.1);
        p.rect(X(-8), Y(0), (w + 16) * s2, 3, INK, 0.3, '#c9ccd3');
        [10, w - 10].forEach(hx => { p.line(X(hx), Y(3), X(hx), Y(3 + dr), INK, 0.5); p.circ(X(hx), Y(3 + dr * 0.5), 1, INK, 0.2, '#555'); });
        p.rect(X(0), Y(3 + dr), w * s2, th * s2, INK, 0.3, '#E2C691'); p.rect(X(2.5), Y(3 + dr + 1.8), (w - 5) * s2, (th - 1.8) * s2, INK, 0.2, '#f0d98c');
        p.rect(X(-0.6) , Y(3 + dr) - 0.6, w * s2 + 1.2, th * s2 + 1.2, '#8a7a5a', 0.35, 'none');
        const lab = (lx, ly, n) => { p.line(lx, ly, X(w + 8), ly, '#2346c0', 0.25); p.circ(X(w + 10), ly, 1.8, '#2346c0', 0.2, '#2346c0'); p.text(X(w + 10), ly + 0.9, String(n), 2.2, '#fff', 'middle', 700); };
        lab(X(10), Y(3 + dr * 0.5), 1); lab(X(w * 0.5), Y(3 + dr + 0.9), 2); lab(X(w * 0.5), Y(3 + dr + th * 0.6), 3); lab(X(w * 0.8), Y(3 + dr + th + 0.6), 4);
        p.text(X(w / 2), Y(3 + dr + th) + 8, `lebar ${K().fmt(cm(it.w))} cm · turun ${K().fmt(dr)} cm dari plafon · tebal ${K().fmt(th)} cm`, 2.1, INK, 'middle');
        calls = ['Kawat/batang gantung + kait, 4 titik per panel, ke rangka plafon', 'Rangka multiplex 18 mm keliling', 'Rockwool di dalam rangka', 'Kain akustik tembus udara, staples di atas'];
      } else {
        let sv = ''; try { sv = detailSVG(m); calls = (typeof CALL !== 'undefined' && CALL) ? CALL.slice() : []; } catch (e) { return; }
        if (!sv) return;
        p.add(sv.replace('<svg ', `<svg x="${x}" y="${y + 12}" width="112" height="${112 * 380 / 660}" `));
      }
      let ly = y + 16;
      calls.forEach((c, i) => { p.circ(x + 116, ly - 0.8, 1.7, '#2346c0', 0.2, '#2346c0'); p.text(x + 116, ly, String(i + 1), 2, '#fff', 'middle', 700);
        wrapT(esc(c), 30).forEach((ln, j) => p.text(x + 119.5, ly + j * 3.1, ln, 2.0, INK)); ly += Math.max(1, wrapT(c, 30).length) * 3.1 + 2.4; });
      k++;
    });
    return p.svg();
  }

  function pages() {
    const walls = ['F', 'R', 'B', 'L'].filter(w => RES.items.some(it => it.t === 'panel' && it.wall === w));
    return [pagePlan(), ...walls.map((w, i) => pageWall(w, i + 1)), pageDetail()];
  }
  window.PBCTreat = { pages };
})();
/* Tombol unduh PDF gambar kerja di hasil Acoustic Treatment */
(function () {
  'use strict';
  async function svgToJpeg(svg, wpx) {
    const img = new Image(), url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    await new Promise((ok, no) => { img.onload = ok; img.onerror = no; img.src = url; });
    const cv = document.createElement('canvas'); cv.width = wpx; cv.height = Math.round(wpx * 297 / 420);
    const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(img, 0, 0, cv.width, cv.height);
    URL.revokeObjectURL(url); return cv.toDataURL('image/jpeg', 0.92);
  }
  async function pdf(btn, info) {
    const t = btn.textContent; btn.disabled = true; btn.textContent = 'Menyiapkan PDF…';
    try {
      const pg = window.PBCTreat.pages().map(s => window.PBCKedap.wrap(s));
      await window.loadJS('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
      const { jsPDF } = window.jspdf, doc = new jsPDF({ unit: 'mm', format: 'a3', orientation: 'landscape' });
      for (let i = 0; i < pg.length; i++) { if (i) doc.addPage('a3', 'landscape'); doc.addImage(await svgToJpeg(pg[i], 3300), 'JPEG', 0, 0, 420, 297); }
      const d = new Date(), tg = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const nm = ('PBC-Gambar-Kerja-Akustik-' + ((S.name || '').trim() || `${RES.Wf}x${RES.D}`) + '-' + tg).replace(/[^\w\- ,]+/g, '').replace(/\s+/g, '-') + '.pdf';
      const blob = doc.output('blob');
      if (typeof window.saveFile === 'function') await window.saveFile(nm, blob); else doc.save(nm);
      info.textContent = `Tersimpan: ${nm} (${pg.length} halaman A3)`;
    } catch (e) { info.textContent = 'PDF gagal dibuat: ' + (e && e.message || e); }
    btn.disabled = false; btn.textContent = t;
  }
  function addCard() {
    const out = document.getElementById('out'); if (!out || typeof RES === 'undefined' || !RES || out.querySelector('#atCard')) return;
    if (!out.children.length) return;
    const c = document.createElement('section'); c.className = 'card'; c.id = 'atCard';
    c.innerHTML = '<div class="num">GAMBAR KERJA</div><h2>Gambar kerja pemasangan (PDF A3)</h2><p class="sub">Denah posisi panel, tampak setiap dinding dengan jarak dari sudut &amp; lantai, titik klip &amp; sekrup, serta detail konstruksi — format sama dengan gambar kerja kedap suara.</p><button class="btn" id="atPdf">Unduh gambar kerja (PDF)</button><p class="note" id="atInfo"></p>';
    out.appendChild(c);
    c.querySelector('#atPdf').onclick = () => pdf(c.querySelector('#atPdf'), c.querySelector('#atInfo'));
  }
  const start = () => { const out = document.getElementById('out'); if (!out) return; new MutationObserver(addCard).observe(out, { childList: true }); addCard(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
