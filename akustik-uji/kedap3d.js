/* PBC Kedap Suara — animasi 3D tahapan pemasangan, mengikuti ukuran ruang dari PBCKedap.compute().
   Koordinat dunia (cm): x = kiri→kanan (0..W), z = depan→belakang (0..D), y = lantai→atas.
   Dinding lokal: u sepanjang dinding (dilihat dari dalam), y tinggi, t = jarak keluar dari muka jadi (0 = cat). */
(function () {
  'use strict';
  const STEPS = [
    ['Kondisi awal', 'Ruangan bata existing, pintu dan jendela sudah ada.'],
    ['Rangka dinding', 'Rangka berdiri sendiri, berjarak 2,5 cm dari dinding lama. Tiang as-ke-as 60 cm, nogging 120 & 240 cm.'],
    ['Rockwool lapis 1', 'Rockwool 50 mm D60 diisi rapat di setiap rongga rangka.'],
    ['Rockwool lapis 2', 'Lapis kedua menutup rongga sampai penuh.'],
    ['Gypsum 12 mm', 'Lapis dalam, kolom 120 cm dari kiri, sambungan mendatar di 120 cm. Pinggiran diberi sealant.'],
    ['Gypsum 9 mm', 'Lapis luar digeser 60 cm, sambungan mendatar di 240 cm — tidak segaris dengan lapis dalam.'],
    ['Plafon', 'Rangka 60 × 60 numpang di atas rangka dinding + hanger, rockwool, lalu gypsum 12 + 9 mm.'],
    ['Kompon & tape', 'Semua sambungan dan kepala sekrup ditutup kompon + tape, diamplas rata.'],
    ['Sealer, cat dasar, cat finish', 'Sealer, cat dasar, lalu cat finish 2 lapis — sambungan tidak terlihat lagi.']
  ];
  const COL = {
    bata: 0xb5654a, plester: 0xd8d2c8, lantai: 0xcfc7bb, kayu: 0xd9b27a, kayu2: 0xc8995a, baja: 0xaab4bf, baja2: 0x8f9aa6,
    rw: 0xe9c75a, rw2: 0xd9b444, g12: 0xd9e4f2, g9: 0xf1ede4, kompon: 0xbfbab0, putih: 0xf4f2ee, gelap: 0x2c2f36,
    dak: 0x9a9a9a, atap: 0x8a6a48, lampu: 0xfff3c4, biru: 0x2346c0, kusen: 0x6b4a2f
  };
  let st = null;
  // mode dinding saja: tanpa tahap plafon
  // langkah yang dibuang (indeks asli): plafon (6) di mode dinding; gypsum lapis 2 (5) di paket Standar
  const dropOf = C => C.ceil === false ? (C.gy && !C.gy.b ? [5, 6] : [6]) : [];
  const stepsOf = C => {
    if (C.ceil !== false) return STEPS;
    const S = STEPS.map(x => x.slice());
    S[0] = ['Kondisi awal', 'Dinding bata existing, pintu dan jendela sudah ada.'];
    if (C.gy && C.gy.b) { S[4] = ['Gypsum 12 mm lapis 1', 'Lembar 120 × 240 dipasang ke rangka, sambungan jatuh di tiang. Pinggiran diberi sealant.']; S[5] = ['Gypsum 12 mm lapis 2', 'Lapis kedua digeser — sambungan tidak segaris dengan lapis 1. Pinggiran diberi sealant.']; }
    else S[4] = ['Gypsum 12 mm', 'Satu lapis gypsum akustik 12 mm, sambungan jatuh di tiang. Pinggiran diberi sealant.'];
    const d = dropOf(C); return S.filter((_, i) => !d.includes(i));
  };

  function mats(T) {
    const m = {}, mk = (c, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.85, metalness: 0 }, o));
    Object.keys(COL).forEach(k => { m[k] = mk(COL[k]); });
    m.baja.metalness = 0.45; m.baja.roughness = 0.45; m.baja2.metalness = 0.45;
    return m;
  }

  function build(T, C, opt) {
    const { R, W8, sy, cf, g } = C, W = R.W, D = R.D, H = R.H, SD = sy.SD;
    const M = mats(T), MC = mats(T), clip = new T.Plane(new T.Vector3(1, 0, 0), 0), geo = new T.BoxGeometry(1, 1, 1);
    Object.values(MC).forEach(m => { m.clippingPlanes = [clip]; m.clipShadows = true; });
    const items = []; // {mesh, step, wall?, cx, cz, kind}
    const root = new T.Group();
    const GA = C.gy ? C.gy.a : 1.2, GB = C.gy ? C.gy.b : 0.9, GT = GA + GB;
    const T0 = { g9: [0, GB], g12: [GB, GT], fr: [GT, GT + SD], gap: 2.5 };
    const brick0 = GT + SD + 2.5, brick1 = brick0 + 15;
    // dinding lokal -> kotak dunia
    const toWorld = (k, u0, u1, y0, y1, t0, t1) => {
      if (k === 'A') return [u0, u1, y0, y1, -t1, -t0];
      if (k === 'B') return [W + t0, W + t1, y0, y1, u0, u1];
      if (k === 'C') return [W - u1, W - u0, y0, y1, D + t0, D + t1];
      return [-t1, -t0, y0, y1, D - u1, D - u0];
    };
    const add = (step, mat, b, meta = {}) => {
      const [x0, x1, y0, y1, z0, z1] = b;
      if (x1 - x0 < 0.05 || y1 - y0 < 0.05 || z1 - z0 < 0.05) return null;
      const ms = new T.Mesh(geo, mat);
      ms.scale.set(x1 - x0, y1 - y0, z1 - z0);
      ms.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
      ms.userData.base = ms.position.clone();
      root.add(ms);
      const it = Object.assign({ mesh: ms, step, cx: ms.position.x, cz: ms.position.z }, meta);
      items.push(it); return it;
    };
    const wadd = (step, mat, k, u0, u1, y0, y1, t0, t1, extra) => add(step, mat, toWorld(k, u0, u1, y0, y1, t0, t1), Object.assign({ wall: k }, extra || {}));
    // potong persegi dikurangi bukaan
    const minus = (r, ops) => {
      let out = [r];
      ops.forEach(o => {
        const nx = [];
        out.forEach(p => {
          if (p[0] >= o.u1 || p[2] <= o.u0 || p[1] >= o.top || p[3] <= o.sill) { nx.push(p); return; }
          if (p[0] < o.u0) nx.push([p[0], p[1], o.u0, p[3]]);
          if (p[2] > o.u1) nx.push([o.u1, p[1], p[2], p[3]]);
          const a = Math.max(p[0], o.u0), b = Math.min(p[2], o.u1);
          if (p[1] < o.sill) nx.push([a, p[1], b, o.sill]);
          if (p[3] > o.top) nx.push([a, o.top, b, p[3]]);
        });
        out = nx;
      });
      return out;
    };
    // lantai
    const WO = C.ceil === false, act = C.act || ['A', 'B', 'C', 'D'];
    if (WO && !C.needD) add(0, M.lantai, [0, W, -3, 0, act.includes('A') ? -brick1 : D - 160, act.includes('A') ? 160 : D + brick1], { kind: 'floor' });
    else add(0, M.lantai, [-brick1, W + brick1, -3, 0, -brick1, D + brick1], { kind: 'floor' });
    // dinding bata + plester (selalu ada), sudut saling menutup
    Object.values(W8).forEach(({ w }) => {
      const k = w.key, L = w.len, ext = brick1;
      // mode dinding saja: dinding lama persis setinggi & sepanjang dinding kedap; sudut hanya diisi bila dinding sebelahnya ikut dikerjakan
      const KL = { A: 'D', B: 'A', C: 'B', D: 'C' }, KR = { A: 'B', B: 'C', C: 'D', D: 'A' };
      const eL = !WO || act.includes(KL[k]) ? 1 : 0, eR = !WO || act.includes(KR[k]) ? 1 : 0, bh = WO ? H : H + 40;
      minus([-ext * eL, 0, L + ext * eR, bh], w.ops).forEach(p => wadd(0, M.bata, k, p[0], p[2], p[1], p[3], brick0 + 1.5, brick1, { kind: 'brick' }));
      minus([-brick0 * eL, 0, L + brick0 * eR, bh], w.ops).forEach(p => wadd(0, M.plester, k, p[0], p[2], p[1], p[3], brick0, brick0 + 1.5, { kind: 'brick' }));
      // kusen pintu/jendela di bata
      w.ops.forEach(o => {
        const kt0 = brick0, kt1 = brick1;
        wadd(0, M.kusen, k, o.u0 - 4, o.u0, o.sill, o.top + 4, kt0, kt1, { kind: 'brick' });
        wadd(0, M.kusen, k, o.u1, o.u1 + 4, o.sill, o.top + 4, kt0, kt1, { kind: 'brick' });
        wadd(0, M.kusen, k, o.u0, o.u1, o.top, o.top + 4, kt0, kt1, { kind: 'brick' });
        if (o.t !== 'door') {
          wadd(0, M.kusen, k, o.u0, o.u1, o.sill - 3, o.sill, kt0, kt1, { kind: 'brick' });
          wadd(0, new T.MeshStandardMaterial({ color: 0x9cc7e8, transparent: true, opacity: 0.35, roughness: 0.1 }), k, o.u0, o.u1, o.sill, o.top, kt0 + 7, kt0 + 8, { kind: 'brick' });
        }
      });
    });
    const KAYU = opt.sys === 'kayu', fm = KAYU ? M.kayu : M.baja, fm2 = KAYU ? M.kayu2 : M.baja2;
    Object.values(W8).forEach(({ w, fr, cav, gd, gl }) => {
      const k = w.key;
      fr.m.forEach(b => wadd(1, b.t === 'tiang' ? fm : fm2, k, b.x0, b.x1, b.y0, b.y1, T0.fr[0], T0.fr[1], { kind: 'wl' }));
      const half = SD - (KAYU ? 5 : 2.5);
      cav.forEach(c => {
        wadd(2, M.rw, k, c.x0 + 0.3, c.x1 - 0.3, c.y0 + 0.3, c.y1 - 0.3, T0.fr[0] + SD - 5, T0.fr[1] - 0.2, { kind: 'wl' });
        wadd(3, M.rw2, k, c.x0 + 0.3, c.x1 - 0.3, c.y0 + 0.3, c.y1 - 0.3, T0.fr[0] + 0.2, T0.fr[0] + half, { kind: 'wl' });
      });
      const sheets = (G, step, mat, t) => G.sh.forEach(s => minus([s.x0 + 0.25, s.y0 + 0.25, s.x1 - 0.25, s.y1 - 0.25], w.ops).forEach(p => wadd(step, mat, k, p[0], p[2], p[1], p[3], t[0], t[1], { kind: 'wl' })));
      sheets(gd, 4, M.g12, T0.g12); if (GB) sheets(gl, 5, M.g9, T0.g9);
      // kompon di sambungan lapis luar
      const kj = new Set(); (GB ? gl : gd).sh.forEach(s => { [s.x0, s.x1].forEach(x => { if (x > 0.5 && x < w.len - 0.5) kj.add('v' + x); }); [s.y0, s.y1].forEach(y => { if (y > 0.5 && y < H - 0.5) kj.add('h' + y); }); });
      kj.forEach(j => {
        const v = +j.slice(1);
        const r = j[0] === 'v' ? [v - 5, 0, v + 5, H] : [0, v - 5, w.len, v + 5];
        minus(r, w.ops).forEach(p => wadd(7, M.kompon, k, p[0], p[2], p[1], p[3], -0.15, 0, { kind: 'wl', kompon: 1 }));
      });
      // cat finish menutup seluruh muka dinding
      minus([0, 0, w.len, H], w.ops).forEach(p => wadd(8, opt.finish === 'gelap' ? M.gelap : M.putih, k, p[0], p[2], p[1], p[3], -0.35, -0.2, { kind: 'wl' }));
      // stop kontak / saklar / AC
      w.outs.forEach(o => { wadd(8, M.putih, k, o.u - 4, o.u + 4, o.h - 6, o.h + 6, -1.2, -0.35, { kind: 'wl' }); wadd(8, M.biru, k, o.u - 1.5, o.u + 1.5, o.h - 2, o.h + 2, -1.4, -1.2, { kind: 'wl' }); });
      w.ac.forEach(a => wadd(8, M.putih, k, a.u - 40, a.u + 40, a.h, a.h + 28, -22, -0.35, { kind: 'wl' }));
    });
    if (WO) { const dr = dropOf(C); items.forEach(it => { it.step -= dr.filter(i => i < it.step).length; }); return { root, items, W, D, H, M, clip }; }
    // ---- plafon ----
    const Y = H, ah = sy.ah, ih = sy.ih;
    const cadd = (mat, x0, x1, y0, y1, z0, z1, step = 6, extra) => add(step, mat, [x0, x1, y0, y1, z0, z1], Object.assign({ kind: 'ceil' }, extra || {}));
    const reach = 2.1 + SD;
    cf.anak.forEach(x => cadd(fm, Math.max(-reach, x - 2.5), Math.min(W + reach, x + 2.5), Y + 2.1, Y + 2.1 + ah, -reach, D + reach));
    cf.ind.forEach(z => cadd(fm2, -reach, W + reach, Y + 2.1 + ah, Y + 2.1 + ah + ih, z - sy.iw / 2, z + sy.iw / 2));
    const topY = opt.top === 'dak' ? H + 65 : H + 40;
    cf.hang.forEach(h => cadd(MC.baja2, h.x - 0.6, h.x + 0.6, Y + 2.1 + ah + ih, topY, h.z - 0.6, h.z + 0.6));
    for (let x = 0; x < W - 0.5; x += 60) for (let z = 0; z < D - 0.5; z += 120) cadd(MC.rw, x + 0.3, Math.min(W, x + 60) - 0.3, Y + 2.1 + ah, Y + 2.1 + ah + 5, z + 0.3, Math.min(D, z + 120) - 0.3);
    g.g12.forEach(r => cadd(MC.g12, r.x0 + 0.25, r.x1 - 0.25, Y + 0.9, Y + 2.1, r.z0 + 0.25, r.z1 - 0.25));
    g.g9.forEach(r => cadd(MC.g9, r.x0 + 0.25, r.x1 - 0.25, Y, Y + 0.9, r.z0 + 0.25, r.z1 - 0.25));
    const cj = new Set(); g.g9.forEach(r => { [r.x0, r.x1].forEach(x => { if (x > 0.5 && x < W - 0.5) cj.add('x' + x); }); [r.z0, r.z1].forEach(z => { if (z > 0.5 && z < D - 0.5) cj.add('z' + z); }); });
    cj.forEach(j => { const v = +j.slice(1); if (j[0] === 'x') cadd(MC.kompon, v - 5, v + 5, Y - 0.15, Y, 0, D, 7); else cadd(MC.kompon, 0, W, Y - 0.15, Y, v - 5, v + 5, 7); });
    cadd(opt.finish === 'gelap' ? MC.gelap : MC.putih, 0, W, Y - 0.35, Y - 0.2, 0, D, 8);
    R.lamps.forEach(l => { const s = cadd(MC.lampu, l.x - 6, l.x + 6, Y - 1.2, Y - 0.35, l.z - 6, l.z + 6, 8); if (s) s.mesh.material = new T.MeshStandardMaterial({ color: 0xfff3c4, emissive: 0xffe28a, emissiveIntensity: 0.9, clippingPlanes: [clip] }); });
    if (opt.top === 'dak') add(0, M.dak, [-brick1, W + brick1, H + 65, H + 77, -brick1, D + brick1], { kind: 'roof' });
    else {
      const rw = -brick1, rx = W + brick1;
      for (let z = 0; z <= D; z += Math.max(100, D / 3)) add(0, M.atap, [rw, rx, H + 40, H + 46, z - 3, z + 3], { kind: 'roof' });
    }
    return { root, items, W, D, H, M, clip };
  }

  function per(st) {
    const r = st.rad, el = st.el, az = st.az;
    st.cam.position.set(st.cx + r * Math.cos(el) * Math.sin(az), st.cy + r * Math.sin(el), st.cz + r * Math.cos(el) * Math.cos(az));
    st.cam.lookAt(st.cx, st.cy, st.cz);
    // potong otomatis: dinding & plafon yang menghadap kamera disembunyikan
    const vx = Math.sin(az), vz = Math.cos(az);
    const nrm = { A: [0, -1], B: [1, 0], C: [0, 1], D: [-1, 0] };
    st.vis = {};
    Object.keys(nrm).forEach(k => { st.vis[k] = st.all || (nrm[k][0] * vx + nrm[k][1] * vz) < 0.25; });
    // plafon dipotong setengah (bagian dekat kamera disembunyikan) supaya isi ruang terlihat
    const cl = st.b.clip;
    if (st.all) { cl.normal.set(0, 1, 0); cl.constant = 1e6; }
    else { cl.normal.set(-vx, 0, -vz); cl.constant = vx * st.cx + vz * st.cz + Math.min(st.b.W, st.b.D) * 0.08; }
  }

  function ghost(st, m, it) {
    if (!m.userData.mat0) m.userData.mat0 = m.material;
    const base = m.userData.mat0, key = base.uuid;
    st.gh = st.gh || {};
    if (!st.gh[key]) { const g = base.clone(); g.transparent = true; g.opacity = it.kind === 'brick' ? 0.12 : 0.28; g.depthWrite = false; st.gh[key] = g; }
    return st.gh[key];
  }
  function apply(st, now) {
    const t = (now - st.t0) / 650;
    st.b.items.forEach(it => {
      const m = it.mesh; let show = it.step <= st.step;
      // dinding yang dekat kamera tetap tampil, tapi tembus pandang supaya isi ruang terlihat
      const near = (it.kind === 'brick' || it.kind === 'wl') && it.wall && !st.vis[it.wall];
      const want = near ? ghost(st, m, it) : (m.userData.mat0 || m.material);
      if (m.material !== want) m.material = want;
      if (it.kind === 'roof') show = st.all;

      if (it.kompon && st.step >= st.S.length - 1) show = false;
      m.visible = show;
      if (show && it.step === st.step && t < 1) {
        const e = 1 - Math.pow(1 - t, 3), off = (1 - e) * 40;
        m.position.set(m.userData.base.x, m.userData.base.y + (it.kind === 'ceil' ? off : 0), m.userData.base.z);
        if (it.kind !== 'ceil') { const n = { A: [0, 1], B: [-1, 0], C: [0, -1], D: [1, 0] }[it.wall] || [0, 0]; m.position.x += n[0] * off; m.position.z += n[1] * off; }
      } else m.position.copy(m.userData.base);
    });
    st.anim = t < 1;
  }

  let LOGO_IMG = null;
  function logoImg() {
    if (LOGO_IMG) return Promise.resolve(LOGO_IMG);
    return new Promise(ok => { const i = new Image(); i.onload = () => { LOGO_IMG = i; ok(i); }; i.onerror = () => ok(null); i.src = 'pbc-mark.png'; });
  }
  function wrapText(g, text, x, y, maxW, lh) {
    const words = text.split(' '); let line = '';
    words.forEach(w => { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > maxW && line) { g.fillText(line, x, y); y += lh; line = w; } else line = t; });
    if (line) g.fillText(line, x, y);
  }
  // rekam animasi semua tahap ke video (MP4 bila HP mendukung, selain itu WebM)
  async function recordVideo(host, C, opt) {
    const btn = host.querySelector('#k3vid'), info = host.querySelector('#k3vs');
    if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) { info.textContent = 'HP/browser ini belum bisa merekam video. Coba di Chrome versi terbaru.'; return; }
    if (st.rec) return;
    const types = ['video/mp4;codecs=avc1.42E01E', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
    const mime = types.find(t => { try { return MediaRecorder.isTypeSupported(t); } catch (e) { return false; } }) || '';
    const ext = mime.indexOf('mp4') >= 0 ? 'mp4' : 'webm';
    const logo = await logoImg();
    const VW = 1080, VH = 1350, GH = 1080; // 4:5 untuk Instagram/WhatsApp
    const out = document.createElement('canvas'); out.width = VW; out.height = VH; const g = out.getContext('2d');
    const cv = st.ren.domElement, ren = st.ren, cam = st.cam;
    const pr = ren.getPixelRatio(); ren.setPixelRatio(1); ren.setSize(VW, GH, false); cam.aspect = VW / GH; cam.updateProjectionMatrix();
    st.rec = true; btn.disabled = true; const label0 = btn.textContent;
    const stream = out.captureStream(30), chunks = [];
    const mr = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 6e6 } : { videoBitsPerSecond: 6e6 });
    mr.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    const done = new Promise(ok => { mr.onstop = ok; });
    const R = C.R, az0 = st.az, el0 = st.el, rad0 = st.rad, step0 = st.step, all0 = st.all;
    st.all = false; st.el = 0.55;
    const STEPS = st.S, f1 = v => String(Math.round(v) / 100).replace('.', ',');
    const STEP_MS = 2600, END_MS = 2600, N = STEPS.length, TOTAL = N * STEP_MS + END_MS;
    const sizeTxt = C.ceil === false ? `Dinding ${C.act.map(k => f1(C.W8[k].w.len)).join(' + ')} m · tinggi ${f1(R.H)} m` : `${f1(R.W)} × ${f1(R.D)} m · tinggi ${f1(R.H)} m`;
    mr.start(500);
    const t0 = performance.now();
    await new Promise(fin => {
      const frame = () => {
        const t = performance.now() - t0;
        if (t >= TOTAL) { fin(); return; }
        const sIdx = Math.min(N - 1, Math.floor(t / STEP_MS));
        st.step = sIdx; st.t0 = t0 + sIdx * STEP_MS;
        st.az = az0 + (t / TOTAL - 0.5) * 0.9; // putar pelan
        per(st); apply(st, performance.now()); ren.render(st.sc, cam);
        g.fillStyle = '#ffffff'; g.fillRect(0, 0, VW, VH);
        g.drawImage(cv, 0, 0, VW, GH);
        // pita bawah
        g.fillStyle = '#0d2259'; g.fillRect(0, GH, VW, VH - GH);
        g.fillStyle = '#F2B705'; g.fillRect(0, GH, VW, 8);
        const endT = t - N * STEP_MS;
        g.fillStyle = '#ffffff'; g.textBaseline = 'alphabetic';
        if (endT < 0) {
          g.font = '600 30px Inter, Arial, sans-serif'; g.fillStyle = '#F2B705'; g.fillText(`TAHAP ${sIdx} / ${N - 1}`, 48, GH + 62);
          g.fillStyle = '#ffffff'; g.font = '700 46px Inter, Arial, sans-serif'; g.fillText(STEPS[sIdx][0], 48, GH + 118);
          g.font = '400 30px Inter, Arial, sans-serif'; g.fillStyle = '#dfe6fb'; wrapText(g, STEPS[sIdx][1], 48, GH + 166, VW - 96, 40);
          // progres
          g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(48, VH - 30, VW - 96, 8);
          g.fillStyle = '#F2B705'; g.fillRect(48, VH - 30, (VW - 96) * Math.min(1, t / (N * STEP_MS)), 8);
        } else {
          g.font = '700 48px Inter, Arial, sans-serif'; g.fillText(C.ceil === false ? 'Dinding kedap suara' : 'Ruang kedap suara', 48, GH + 110);
          g.font = '400 32px Inter, Arial, sans-serif'; g.fillStyle = '#dfe6fb'; g.fillText(sizeTxt, 48, GH + 160);
          g.fillText('Konsultasi & survei gratis · WA 0857-4502-6574', 48, GH + 212);
        }
        // logo di pojok atas
        g.fillStyle = 'rgba(255,255,255,.92)'; g.fillRect(28, 28, 360, 96);
        if (logo) g.drawImage(logo, 40, 38, 76, 76);
        g.fillStyle = '#014AA1'; g.font = '700 30px Inter, Arial, sans-serif'; g.fillText('PRATAMA BUILD', 128, 72);
        g.font = '600 22px Inter, Arial, sans-serif'; g.fillText('& CONSTRUCTION', 128, 102);
        info.textContent = `Merekam video… ${Math.min(100, Math.round(t / TOTAL * 100))}% — jangan tutup layar`;
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    });
    mr.stop(); await done;
    ren.setPixelRatio(pr); st.az = az0; st.el = el0; st.rad = rad0; st.all = all0; st.step = step0; st.t0 = 0; st.rec = false;
    const w = cv.clientWidth, h = cv.clientHeight; if (w && h) { ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    per(st); apply(st, performance.now() + 1e6); ren.render(st.sc, cam);
    const blob = new Blob(chunks, { type: mime || 'video/webm' });
    const d = new Date(), tg = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const nm = `PBC-Animasi-Kedap-Suara-${C.ceil === false ? 'Dinding-' + C.act.map(k => f1(C.W8[k].w.len)).join('-') + 'x' + f1(R.H) : f1(R.W) + 'x' + f1(R.D)}-${tg}.${ext}`;
    try { if (typeof window.saveFile === 'function') await window.saveFile(nm, blob); else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nm; a.click(); } info.textContent = `Video tersimpan: ${nm} (${(blob.size / 1048576).toFixed(1)} MB)`; }
    catch (e) { info.textContent = 'Video gagal disimpan: ' + (e && e.message || e); }
    btn.disabled = false; btn.textContent = label0;
  }

  function mount(host, C, opt) {
    const T = window.THREE; if (!T) { host.innerHTML = '<p class="note">3D butuh internet untuk memuat mesin gambar.</p>'; return; }
    if (st) { try { st.ren.dispose(); } catch (e) {} cancelAnimationFrame(st.raf); clearInterval(st.play); }
    const STEPS = stepsOf(C);
    host.innerHTML = `<div id="k3lab" style="min-height:58px;background:#f4f6fb;border-radius:10px;padding:8px 10px;margin-bottom:8px;font-size:14px;line-height:1.45"></div>
      <canvas id="k3cv" style="width:100%;height:min(80vw,520px);display:block;border-radius:12px;background:#eef1f5;touch-action:none"></canvas>
      <input id="k3sl" type="range" min="0" max="${STEPS.length - 1}" value="${STEPS.length - 1}" style="width:100%;margin:10px 0 4px">
      <div class="chips" style="margin:4px 0 6px">
        <button class="chip" id="k3prev">‹ Sebelumnya</button><button class="chip on" id="k3play">▶ Putar</button><button class="chip" id="k3next">Berikutnya ›</button>
      </div>
      <div class="chips" style="margin-bottom:6px">
        <button class="chip ${opt.finish !== 'gelap' ? 'on' : ''}" data-fin="putih">Cat putih</button><button class="chip ${opt.finish === 'gelap' ? 'on' : ''}" data-fin="gelap">Cat gelap (studio)</button>
        <button class="chip" id="k3all">Dinding depan padat</button><button class="chip" id="k3png">Unduh gambar 3D</button>
      </div><button class="btn" id="k3vid" style="margin:4px 0 8px">Unduh video animasi</button><div id="k3vs" class="note" style="margin-bottom:6px"></div><div>
      </div><p class="note">${C.ceil === false ? 'Geser satu jari untuk memutar, cubit dua jari untuk zoom. Dinding yang membelakangi kamera dibuat tembus pandang.' : 'Geser satu jari untuk memutar, cubit dua jari untuk zoom. Dinding yang menghadap Bapak dibuat tembus pandang dan plafon dipotong setengah, supaya isi ruangan terlihat.'}</p>`;
    const cv = host.querySelector('#k3cv');
    const ren = new T.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: true });
    ren.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); ren.localClippingEnabled = true;
    const sc = new T.Scene(); sc.background = new T.Color(0xeef1f5);
    sc.add(new T.HemisphereLight(0xffffff, 0x8a7f72, 0.75));
    const dl = new T.DirectionalLight(0xffffff, 0.75); dl.position.set(-300, 600, -400); sc.add(dl);
    const dl2 = new T.DirectionalLight(0xffffff, 0.35); dl2.position.set(500, 300, 600); sc.add(dl2);
    const b = build(T, C, opt); sc.add(b.root);
    const cam = new T.PerspectiveCamera(38, 1, 5, 20000);
    const size = Math.max(b.W, b.D, b.H);
    st = { T, ren, sc, cam, b, S: STEPS, step: STEPS.length - 1, t0: 0, az: 0, el: 0.55, rad: size * 2.25, cx: b.W / 2, cy: b.H * 0.36, cz: b.D / 2, all: false, vis: {}, raf: 0, play: 0, opt };
    // sudut awal: kamera di seberang dua dinding bersebelahan yang paling banyak pintu/jendela/titik
    const score = k => { if (!C.W8[k]) return -9; const w = C.W8[k].w; return w.ops.length * 3 + w.outs.length + w.ac.length; };
    const pairs = [['C', 'D', 1, -1], ['B', 'C', -1, -1], ['A', 'B', -1, 1], ['D', 'A', 1, 1]];
    // [dinding1, dinding2, arah kamera x, arah kamera z]; kamera berada di sisi berlawanan
    let best = pairs[0], bs = -1;
    pairs.forEach(p => { const v = score(p[0]) + score(p[1]) + (p[0] === 'C' || p[1] === 'C' ? 0.5 : 0); if (v > bs) { bs = v; best = p; } });
    st.az = Math.atan2(best[2] * b.W * 0.9, best[3] * b.D * 1.1);
    if (C.ceil === false && !C.needD) {
      // satu bidang (A atau C): kamera dari dalam ruangan, menghadap dinding
      const k = C.act[0], wl = C.W8[k].w.len, sz = Math.max(wl, b.H);
      st.cx = b.W / 2; st.cz = k === 'A' ? 60 : b.D - 60; st.az = (k === 'A' ? 0 : Math.PI) + 0.45; st.el = 0.32; st.rad = sz * 2.0;
    } else if (C.ceil === false) {
      const n = { A: [0, 1], B: [-1, 0], C: [0, -1], D: [1, 0] }; let vx = 0, vz = 0;
      C.act.forEach(k => { vx += n[k][0]; vz += n[k][1]; });
      if (Math.abs(vx) + Math.abs(vz) > 0.01) st.az = Math.atan2(vx, vz) + 0.35;
    }
    const lab = host.querySelector('#k3lab'), sl = host.querySelector('#k3sl');
    const setStep = s => { st.step = Math.max(0, Math.min(STEPS.length - 1, s)); st.t0 = performance.now(); sl.value = st.step; lab.innerHTML = `<b>${st.step}. ${STEPS[st.step][0]}</b><br>${STEPS[st.step][1]}`; };
    const resize = () => { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
    let dirty = true;
    const loop = now => {
      st.raf = requestAnimationFrame(loop);
      if (st.rec) return;
      if (!dirty && !st.anim) return;
      resize(); per(st); apply(st, now); ren.render(sc, cam); dirty = false;
    };
    const stopPlay = () => { clearInterval(st.play); st.play = 0; host.querySelector('#k3play').textContent = '▶ Putar'; };
    sl.oninput = () => { stopPlay(); setStep(+sl.value); dirty = true; };
    host.querySelector('#k3prev').onclick = () => { stopPlay(); setStep(st.step - 1); dirty = true; };
    host.querySelector('#k3next').onclick = () => { stopPlay(); setStep(st.step + 1); dirty = true; };
    host.querySelector('#k3play').onclick = e => {
      if (st.play) { stopPlay(); return; }
      e.target.textContent = '❚❚ Jeda'; if (st.step >= STEPS.length - 1) setStep(0); dirty = true;
      st.play = setInterval(() => { if (st.step >= STEPS.length - 1) { stopPlay(); return; } setStep(st.step + 1); dirty = true; }, 2300);
    };
    host.querySelector('#k3all').onclick = e => { st.all = !st.all; e.target.classList.toggle('on', st.all); dirty = true; };
    host.querySelectorAll('[data-fin]').forEach(bt => bt.onclick = () => { opt.finish = bt.dataset.fin; if (opt.onFinish) opt.onFinish(opt.finish); mount(host, C, opt); });
    host.querySelector('#k3vid').onclick = () => recordVideo(host, C, opt);
    host.querySelector('#k3png').onclick = async () => {
      per(st); apply(st, performance.now() + 1e6); ren.render(sc, cam);
      const blob = await new Promise(r => cv.toBlob(r, 'image/png'));
      const nm = 'PBC-Kedap-Suara-3D-tahap-' + st.step + '.png';
      if (typeof window.saveFile === 'function') await window.saveFile(nm, blob);
      else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nm; a.click(); }
    };
    // putar & zoom
    const pts = new Map(); let pinch0 = 0, rad0 = 0;
    cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) { const [a, c] = [...pts.values()]; pinch0 = Math.hypot(a[0] - c[0], a[1] - c[1]); rad0 = st.rad; } });
    cv.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) return;
      const p = pts.get(e.pointerId), dx = e.clientX - p[0], dy = e.clientY - p[1]; pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 1) { st.az -= dx * 0.008; st.el = Math.max(0.05, Math.min(1.45, st.el + dy * 0.006)); }
      else if (pts.size === 2 && pinch0) { const [a, c] = [...pts.values()]; st.rad = Math.max(size * 0.9, Math.min(size * 6, rad0 * pinch0 / Math.max(10, Math.hypot(a[0] - c[0], a[1] - c[1])))); }
      dirty = true;
    });
    const up = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch0 = 0; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', e => { e.preventDefault(); st.rad = Math.max(size * 0.9, Math.min(size * 6, st.rad * (1 + Math.sign(e.deltaY) * 0.1))); dirty = true; }, { passive: false });
    setStep(STEPS.length - 1); st.t0 = 0;
    st.raf = requestAnimationFrame(loop);
    window.addEventListener('resize', () => { dirty = true; });
    try { new ResizeObserver(() => { dirty = true; }).observe(cv); } catch (e) {}
  }
  window.PBCKedap3D = { mount, STEPS, state: () => st };
})();
