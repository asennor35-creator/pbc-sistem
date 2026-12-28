/* PBC — penawaran otomatis dari gambar kerja kedap suara (mode "Dinding saja").
   Gaya mengikuti penawaran PBC/QTN/1226/003 (Ibu Iluh): kop biru-kuning, dua panel data, tabel per paket,
   ringkasan & tahap pembayaran 50/30/20, catatan, tanda tangan.
   Harga satuan per m² bisa diubah dan tersimpan di HP ini (localStorage). Tidak ada data klien di kode ini. */
(function () {
  'use strict';
  const KEY = 'pbcak_qtn';
  const HARGA0 = { rangka_kayu: 570000, rangka_kanalc: 410000, rw_kayu: 500000, rw_kanalc: 480000, gyp1: 290000, gyp2: 160000, fin_std: 155000, fin_prem: 170000, mob: 700000 };
  const HLAB = [['rangka_kayu', 'Rangka kayu 5/10', 'm²'], ['rangka_kanalc', 'Rangka kanal C75', 'm²'], ['rw_kayu', 'Rockwool 2 × 50 mm (rangka kayu)', 'm²'], ['rw_kanalc', 'Rockwool 50 + 25 mm (kanal C)', 'm²'],
    ['gyp1', 'Gypsum akustik 12 mm lapis 1 + sealant', 'm²'], ['gyp2', 'Gypsum akustik 12 mm lapis 2', 'm²'], ['fin_std', 'Finishing standar (cat putih)', 'm²'], ['fin_prem', 'Finishing premium (Dulux/Jotun)', 'm²'], ['mob', 'Mobilisasi & pembersihan', 'ls']];
  let Q = { lang: 'id', nama: '', lokasi: '', no: '', lama: '7–9', rek: '', ttd: '', harga: Object.assign({}, HARGA0), last: { mmyy: '1226', n: 3 } };
  try { const v = JSON.parse(localStorage.getItem(KEY) || 'null'); if (v) { Q = Object.assign(Q, v); Q.harga = Object.assign({}, HARGA0, v.harga || {}); } } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(Q)); } catch (e) { alert('Penyimpanan HP penuh — tanda tangan mungkin terlalu besar.'); } };
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const EN = () => Q.lang === 'en', T = (id, en) => EN() ? en : id;
  const rp = v => EN() ? 'IDR ' + Math.round(v).toLocaleString('en-US') : 'Rp ' + Math.round(v).toLocaleString('id-ID');
  const dp = s => EN() ? s : s.replace('.', ',');
  const dec = (v, n = 2) => dp((Math.round(v * 10 ** n) / 10 ** n).toFixed(n).replace(/0+$/, '').replace(/\.$/, ''));
  const m2 = v => dec(v / 100, 2), mt = v => dp((v / 100).toFixed(2));
  const BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const tgl = d => EN() ? `${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}` : `${d.getDate()} ${BLN[d.getMonth()]} ${d.getFullYear()}`;
  const mmyy = () => { const d = new Date(); return String(d.getMonth() + 1).padStart(2, '0') + String(d.getFullYear()).slice(2); };
  const nextNo = () => { const m = mmyy(), n = Q.last && Q.last.mmyy === m ? Q.last.n + 1 : 1; return `PBC/QTN/${m}/${String(n).padStart(3, '0')}`; };
  const WNM = { A: 'depan', B: 'kanan', C: 'belakang', D: 'kiri' }, WEN = { A: 'front', B: 'right', C: 'back', D: 'left' };
  const wn = k => T(WNM[k], WEN[k]);

  // ---------- isi penawaran dari hasil hitung gambar kerja ----------
  function paket(C, prem) {
    const H = Q.harga, kayu = (C.sy.SD === 10), vol = Math.round(C.area / 100) / 100, lok = (Q.lokasi || 'lokasi').split(',')[0].trim();
    const rows = [
      kayu ? [T('Rangka kayu 5/10 cm (kayu kering, diberi anti rayap), jarak tiang 60 cm, nogging tiap 120 cm. Rangka berdiri sendiri, diberi celah 2–3 cm dari dinding lama (tidak menempel)', 'Timber frame 5/10 cm (kiln-dried, termite treated), studs at 60 cm centres, noggings every 120 cm. Free-standing frame with a 2–3 cm gap from the existing wall (not touching)'), vol, 'm²', H.rangka_kayu]
        : [T('Rangka baja ringan kanal C75 tebal 0,75 mm, jarak tiang 60 cm, nogging tiap 120 cm, rangka berdiri sendiri dengan celah 2–3 cm dari dinding lama', 'Light steel C75 stud frame, 0.75 mm thick, studs at 60 cm centres, noggings every 120 cm, free-standing with a 2–3 cm gap from the existing wall'), vol, 'm²', H.rangka_kanalc],
      kayu ? [T('Rockwool density 60 kg/m³, 2 lapis × 50 mm (total 10 cm), diisi penuh di antara rangka', 'Rockwool 60 kg/m³, 2 layers × 50 mm (10 cm total), fully filling the frame cavities'), vol, 'm²', H.rw_kayu]
        : [T('Rockwool density 60 kg/m³, 50 mm + 25 mm (total 7,5 cm), diisi penuh di antara rangka', 'Rockwool 60 kg/m³, 50 mm + 25 mm (7.5 cm total), fully filling the frame cavities'), vol, 'm²', H.rw_kanalc]];
    if (prem) {
      rows.push([T('Gypsum akustik Jayaboard SoundStop 12 mm lapis 1', 'Jayaboard SoundStop 12 mm acoustic gypsum, layer 1'), vol, 'm²', H.gyp1]);
      rows.push([T('Gypsum akustik Jayaboard SoundStop 12 mm lapis 2, sambungan dipasang selang-seling dengan lapis 1, sealant akustik di seluruh pinggiran kedua lapis', 'Jayaboard SoundStop 12 mm acoustic gypsum, layer 2, joints staggered from layer 1, acoustic sealant around all edges of both layers'), vol, 'm²', H.gyp2]);
      rows.push([T('Finishing premium: kompon + tape, cat dasar (sealer), cat Dulux/Jotun premium 2 lapis (warna bebas)', 'Premium finish: jointing compound + tape, sealer, 2 coats of Dulux/Jotun premium paint (any colour)'), vol, 'm²', H.fin_prem]);
    } else {
      rows.push([T('Gypsum akustik Jayaboard SoundStop 12 mm 1 lapis + sealant di seluruh pinggiran', 'Jayaboard SoundStop 12 mm acoustic gypsum, 1 layer + sealant around all edges'), vol, 'm²', H.gyp1]);
      rows.push([T('Finishing: kompon + tape di sambungan, cat dasar (sealer), cat dinding 2 lapis warna putih', 'Finish: jointing compound + tape, sealer, 2 coats of white wall paint'), vol, 'm²', H.fin_std]);
    }
    rows.push([T(`Mobilisasi, angkut material ke ${esc(lok)}, proteksi area &amp; pembersihan setelah selesai`, `Mobilisation, material delivery to ${esc(lok)}, area protection &amp; cleaning after completion`), 1, 'ls', H.mob]);
    const tot = rows.reduce((a, r) => a + Math.round(r[1] * r[3]), 0);
    return { kode: prem ? 'B' : 'A', judul: T(`PAKET ${prem ? 'PREMIUM' : 'STANDAR'} – RANGKA ${kayu ? 'KAYU' : 'KANAL C'}`, `${prem ? 'PREMIUM' : 'STANDARD'} PACKAGE – ${kayu ? 'TIMBER' : 'C-STUD'} FRAME`), rows, tot, kayu };
  }

  const CSS = `.qp{width:794px;height:1123px;position:relative;padding:44px 48px 60px;box-sizing:border-box;background:#fff;color:#1a1a1a;font-family:Inter,'DejaVu Sans',Arial,sans-serif;font-size:10.5px;line-height:1.38;overflow:hidden}
.qp .hd{display:flex;align-items:center;gap:10px;border-bottom:2.5px solid #014AA1;padding-bottom:7px}.qp .hd img{height:48px}.qp .hd b{color:#014AA1;font-size:16px;display:block;letter-spacing:.2px}
.qp .hd .s{font-size:8px;letter-spacing:2.4px;color:#555}.qp .hd .r{margin-left:auto;text-align:right}.qp .hd .r b{font-size:18px;color:#0d2259}.qp .hd .r span{font-size:8.5px;color:#014AA1;font-weight:700}
.qp .pn{display:flex;gap:10px;margin:12px 0}.qp .pn>div{flex:1;background:#EAF1FB;border:1px solid #c9d8ef;border-radius:5px;padding:8px 10px}.qp .pn h4{margin:0 0 4px;color:#014AA1;font-size:9px;letter-spacing:.6px}
.qp .pn small{display:block;color:#666;font-size:7.5px;margin-top:5px;letter-spacing:.4px}.qp .pn p{margin:0;font-weight:700}
.qp table{width:100%;border-collapse:collapse;margin:8px 0;font-size:10px}.qp td{border-bottom:1px solid #d5dbe6;padding:5px 6px;vertical-align:middle}.qp .c{text-align:center;white-space:nowrap}.qp .r{text-align:right;white-space:nowrap}
.qp .th td{background:#014AA1;color:#fff;font-weight:700}.qp .sec td{background:#EAF1FB;font-weight:700}.qp .tot td{background:#014AA1;color:#fff;font-weight:800;font-size:11.5px;border:0}
.qp .ft{position:absolute;bottom:26px;left:48px;right:48px;border-top:1px solid #ccc;padding-top:5px;font-size:8px;color:#666;display:flex;justify-content:space-between}
.qp .g2{display:flex;gap:16px}.qp .g2>div{flex:1}.qp h5{color:#014AA1;margin:12px 0 5px;font-size:10px;letter-spacing:.3px}.qp ol{margin:0;padding-left:16px}.qp li{margin-bottom:3px}
.qp .yl{height:3px;background:#F2B705;width:60px;margin-top:3px}`;

  function head(sub) {
    return `<div class="hd"><img src="pbc-mark.png"><div><b>PRATAMA BUILD &amp; CONSTRUCTION</b><div class="s">BUILD · INTERIOR · ACOUSTIC</div><div style="font-size:8px">WA +62 857-4502-6574 · pratamabuild.id<br>Banjar Anyar, Kediri, Tabanan, Bali</div></div><div class="r"><b>${T('PENAWARAN HARGA', 'QUOTATION')}</b><div class="yl" style="margin-left:auto"></div><span>${sub}</span></div></div>`;
  }
  const foot = (n, N) => `<div class="ft"><span>Pratama Build &amp; Construction · WA +62 857-4502-6574 · pratamabuild.id</span><span>${T('Halaman', 'Page')} ${n} ${T('dari', 'of')} ${N}</span></div>`;
  function table(P) {
    let h = `<table><tr class="th"><td class="c">No</td><td>${T('Uraian Pekerjaan', 'Description')}</td><td class="c">${T('Volume', 'Qty')}</td><td class="c">${T('Sat.', 'Unit')}</td><td class="r">${T('Harga Satuan', 'Unit Rate')}</td><td class="r">${T('Jumlah', 'Amount')}</td></tr><tr class="sec"><td class="c">${P.kode}</td><td colspan="5">${P.judul}</td></tr>`;
    P.rows.forEach((r, i) => { h += `<tr><td class="c">${P.kode}${i + 1}</td><td>${r[0]}</td><td class="c">${dec(r[1])}</td><td class="c">${r[2]}</td><td class="r">${rp(r[3])}</td><td class="r">${rp(Math.round(r[1] * r[3]))}</td></tr>`; });
    return h + `<tr class="tot"><td colspan="5">TOTAL ${P.judul}</td><td class="r">${rp(P.tot)}</td></tr></table>`;
  }

  function pages(C, img3d) {
    const R = C.R, WS = C.act.map(k => C.W8[k].w), ops = WS.flatMap(w => w.ops), nd = ops.filter(o => o.t === 'door').length, nj = ops.length - nd;
    const kotor = WS.reduce((a, w) => a + w.len * R.H, 0), nama = esc(Q.nama || T('[Nama klien]', '[Client name]')), lok = esc(Q.lokasi || T('[Lokasi]', '[Location]')), no = esc(Q.no || nextNo());
    const A = paket(C, false), B = paket(C, true), d0 = new Date(), d1 = new Date(Date.now() + 14 * 864e5);
    const tebal = Math.round(2.5 + C.sy.SD + C.gy.a + C.gy.b);
    const ukur = C.act.length === 1 ? T(`tinggi ${mt(R.H)} m × lebar ${mt(WS[0].len)} m`, `${mt(R.H)} m high × ${mt(WS[0].len)} m wide`)
      : `${C.act.map(k => `${k} ${mt(C.W8[k].w.len)} m`).join(' + ')}, ${T('tinggi', 'height')} ${mt(R.H)} m`;
    const bk = [nd ? nd + T(' pintu', nd > 1 ? ' doors' : ' door') : '', nj ? nj + T(' jendela', nj > 1 ? ' windows' : ' window') : ''].filter(Boolean).join(' &amp; ');
    const bukaan = ops.length ? T(`, dikurangi ${bk} → luas bersih ${m2(C.area / 100)} m²`, `, less ${bk} → net area ${m2(C.area / 100)} m²`) : '';
    const kerja = T(`Dinding kedap suara ${C.act.length} bidang, ${ukur} = ${m2(kotor / 100)} m²`, `Soundproof wall, ${C.act.length} ${C.act.length > 1 ? 'walls' : 'wall'}, ${ukur} = ${m2(kotor / 100)} m²`) + bukaan;
    const N = 3;
    const p1 = `<div class="qp">${head(T('DINDING KEDAP SUARA (SOUNDPROOFING)', 'SOUNDPROOF WALL'))}
      <div class="pn"><div><h4>${T('DATA KLIEN', 'CLIENT')}</h4><small>${T('NAMA', 'NAME')}</small><p>${nama}</p><small>${T('PEKERJAAN', 'SCOPE')}</small><p>${kerja}</p><small>${T('LOKASI', 'LOCATION')}</small><p>${lok}</p></div>
      <div><h4>${T('DETAIL DOKUMEN', 'DOCUMENT DETAILS')}</h4><small>${T('NO. PENAWARAN', 'QUOTATION NO.')}</small><p>${no}</p><small>${T('TANGGAL', 'DATE')}</small><p>${tgl(d0)}</p><small>${T('BERLAKU SAMPAI', 'VALID UNTIL')}</small><p>${tgl(d1)}</p></div></div>
      <p style="margin:0 0 4px">${T('Dengan hormat, bersama ini kami sampaikan penawaran harga pekerjaan dinding kedap suara, sudah termasuk material dan jasa pasang. Tersedia dua pilihan paket yang dibedakan oleh lapisan gypsum dan kualitas finishing.',
        'Thank you for the opportunity. Please find below our quotation for the soundproof wall works, including materials and installation. Two packages are offered; they differ in the gypsum layers and the finishing quality.')}</p>
      ${table(A)}${table(B)}${foot(1, N)}</div>`;
    const t = P => { const a = Math.round(P.tot * 0.5), b = Math.round(P.tot * 0.3); return [P.tot, a, b, P.tot - a - b]; };
    const rk = P => { const v = t(P); return `<tr><td class="c">${P.kode}</td><td>${P.kode === 'A' ? T('Paket Standar', 'Standard Package') : T('Paket Premium', 'Premium Package')}</td><td>${A.kayu ? T('Kayu + rockwool 10 cm', 'Timber + 10 cm rockwool') : T('Kanal C75 + rockwool 7,5 cm', 'C75 stud + 7.5 cm rockwool')}</td>${v.map(x => `<td class="r">${rp(x)}</td>`).join('')}</tr>`; };
    const dataUkur = WS.map(w => `<tr><td>${T('Dinding', 'Wall')} ${w.key} (${wn(w.key)})</td><td class="r">${mt(w.len)} × ${mt(R.H)} m</td></tr>`).join('')
      + (ops.length ? ops.map(o => `<tr><td>${o.t === 'door' ? T('Pintu', 'Door') : T('Jendela', 'Window')}</td><td class="r">${mt(o.u1 - o.u0)} × ${mt(o.top - o.sill)} m</td></tr>`).join('') : `<tr><td>${T('Pintu / jendela', 'Doors / windows')}</td><td class="r">${T('tidak ada (dinding penuh)', 'none (full wall)')}</td></tr>`)
      + `<tr><td><b>${T('Luas bersih', 'Net area')}</b></td><td class="r"><b>${m2(C.area / 100)} m²</b></td></tr><tr><td>${T('Ruangan berkurang', 'Room depth lost')}</td><td class="r">±${tebal} cm</td></tr>`;
    const sus = EN() ? ['Existing wall (brick) — not demolished', 'Gap 2.5 cm — frame does not touch the wall', 'Free-standing frame + rockwool, rubber isolation at top &amp; bottom', '12 mm acoustic gypsum (Standard 1 layer, Premium 2 layers) + sealant on all edges', 'Jointing compound, sealer, finish paint']
      : ['Dinding lama (bata) — tidak dibongkar', 'Celah 2,5 cm — rangka tidak menempel', 'Rangka berdiri sendiri + rockwool, tumpuan atas &amp; bawah diberi karet peredam', 'Gypsum akustik 12 mm (Standar 1 lapis, Premium 2 lapis) + sealant di semua pinggiran', 'Kompon, sealer, cat finish'];
    const p2 = `<div class="qp">${head(`${no} · ${nama}`)}
      <div class="g2"><div><h5>${T('GAMBAR 3D PEKERJAAN', '3D VIEW OF THE WORKS')}</h5>${img3d ? `<img src="${img3d}" style="width:100%;border:1px solid #d5dbe6;border-radius:5px">` : `<p>${T('(gambar 3D tidak tersedia)', '(3D view not available)')}</p>`}</div>
      <div><h5>${T('SUSUNAN DINDING (dari luar ke dalam)', 'WALL BUILD-UP (outside to inside)')}</h5><ol>${sus.map(x => `<li>${x}</li>`).join('')}</ol>
      <h5>${T('DATA UKUR', 'MEASUREMENTS')}</h5><table>${dataUkur}</table></div></div>
      <h5>${T('RINGKASAN PILIHAN &amp; TAHAP PEMBAYARAN', 'PACKAGE SUMMARY &amp; PAYMENT STAGES')}</h5><table><tr class="th"><td class="c">${T('Kode', 'Code')}</td><td>${T('Paket', 'Package')}</td><td>${T('Rangka', 'Frame')}</td><td class="r">${T('Total Harga', 'Total')}</td><td class="r">${T('Tahap', 'Stage')} 1 · 50%</td><td class="r">${T('Tahap', 'Stage')} 2 · 30%</td><td class="r">${T('Tahap', 'Stage')} 3 · 20%</td></tr>${rk(A)}${rk(B)}</table>
      <p style="margin-top:6px">${T('Pilih salah satu paket. Paket Premium meredam suara lebih baik karena memakai gypsum akustik 12 mm dua lapis (lebih berat dan rapat) dengan sambungan selang-seling, sehingga celah suara tertutup rapat. Paket Premium kami sarankan untuk studio musik, home theater, atau kamar yang bersebelahan dengan sumber bising.',
        'Please choose one package. The Premium package blocks more sound because it uses two layers of 12 mm acoustic gypsum (heavier and denser) with staggered joints, closing the paths sound can leak through. We recommend Premium for music studios, home theatres, or bedrooms next to a noise source.')}</p>${foot(2, N)}</div>`;
    const rek = Q.rek ? T(`Transfer ke ${esc(Q.rek)}, atau QRIS PBC.`, `Bank transfer to ${esc(Q.rek)}, or PBC QRIS.`) : T('Transfer ke rekening PBC (dikirim bersama invoice), atau QRIS PBC.', 'Bank transfer to the PBC account (sent with the invoice), or PBC QRIS.');
    const cat = EN() ? ['The price includes materials, installation, delivery to site, and cleaning.', `The room loses about ±${tebal} cm on this wall side.`, 'Power sockets, switches, or pipes on this wall are relocated to the new wall; the cost is quoted separately after a site check.', 'Ceiling, floor, doors, and windows are not included. Sound can also travel through these, so for the best result they may need treatment too.', 'Measurements are re-checked during the survey. If the area changes, the price is adjusted using the rates per m² above.', `Work duration about ${esc(Q.lama || '7–9')} working days after materials arrive on site.`]
      : ['Harga sudah termasuk material, jasa pasang, angkut ke lokasi, dan pembersihan.', `Ruangan berkurang di sisi dinding ini: ±${tebal} cm.`, 'Stop kontak, saklar, atau pipa di dinding ini dipindahkan ke dinding baru; biaya dihitung terpisah setelah dicek di lokasi.', 'Plafon, lantai, pintu, dan jendela tidak termasuk. Suara juga bisa merambat lewat bagian tersebut, jadi untuk hasil maksimal bagian lain perlu ditangani juga.', 'Ukuran dicek ulang saat survei. Bila luas berubah, harga disesuaikan memakai harga satuan per m² di atas.', `Lama pengerjaan ±${esc(Q.lama || '7–9')} hari kerja setelah material tiba di lokasi.`];
    const bay = EN() ? ['Stage 1 · 50% down payment for materials, paid once the quotation is approved.', 'Stage 2 · 30% after the frame, rockwool, and gypsum are installed (before finishing).', 'Stage 3 · 20% after finishing and handover.', rek, 'Final price; PBC is not VAT-registered, so no VAT is charged.']
      : ['Tahap 1 · 50% uang muka untuk pembelian material, dibayar setelah penawaran disetujui.', 'Tahap 2 · 30% setelah rangka, rockwool, dan gypsum terpasang (sebelum finishing).', 'Tahap 3 · 20% setelah finishing selesai dan serah terima.', rek, 'Harga final; PBC belum PKP sehingga tidak dikenakan PPN.'];
    const li = a => `<ol>${a.map(x => `<li>${x}</li>`).join('')}</ol>`;
    const p3 = `<div class="qp">${head(`${no} · ${nama}`)}
      <div class="g2"><div><h5>${T('LINGKUP &amp; CATATAN', 'SCOPE &amp; NOTES')}</h5>${li(cat)}</div>
      <div><h5>${T('PEMBAYARAN', 'PAYMENT')}</h5>${li(bay)}
      <h5>${T('GARANSI', 'WARRANTY')}</h5>${li([T('6 bulan untuk retak sambungan gypsum dan rangka yang goyang, tidak termasuk kerusakan akibat benturan, air, atau rayap dari bangunan lama.', '6 months for cracked gypsum joints and loose framing, excluding damage from impact, water, or termites from the existing building.')])}
      <h5>${T('YANG PERLU DISIAPKAN KLIEN', 'CLIENT TO PROVIDE')}</h5>${li([T('Area kerja kosong dari barang, akses listrik untuk alat kerja.', 'A clear work area and a power supply for tools.')])}</div></div>
      <div class="g2" style="margin-top:34px;text-align:center"><div><b>PRATAMA BUILD &amp; CONSTRUCTION</b><div style="height:110px;display:flex;align-items:center;justify-content:center">${Q.ttd ? `<img src="${Q.ttd}" style="max-height:105px;max-width:220px">` : ''}</div>Norasen – Managing Director</div>
      <div><b>${T('DISETUJUI KLIEN', 'APPROVED BY CLIENT')}</b><div style="margin-top:4px">${T('Pilihan paket', 'Package chosen')}: A / B *</div><div style="height:88px"></div>${nama}</div></div>
      <p style="font-size:8.5px;color:#666;margin-top:10px">* ${T('coret yang tidak dipilih', 'cross out the one not chosen')}</p>${foot(3, N)}</div>`;
    return [p1, p2, p3];
  }

  // ---------- gambar 3D di tahap terakhir ----------
  async function grab3D() {
    const sl = document.getElementById('k3sl'), cv = document.getElementById('k3cv');
    if (!cv) return '';
    if (sl && +sl.value !== +sl.max) { sl.value = sl.max; sl.dispatchEvent(new Event('input')); await new Promise(r => setTimeout(r, 900)); }
    try { return cv.toDataURL('image/jpeg', 0.9); } catch (e) { return ''; }
  }

  // ---------- tampilan di aplikasi ----------
  function card(C) {
    const out = $('kedapOut'); if (!out) return;
    let box = $('qtnCard'); if (box) box.remove();
    box = document.createElement('section'); box.className = 'card'; box.id = 'qtnCard';
    if (!C.wallOnly) {
      box.innerHTML = '<div class="num">PENAWARAN</div><h2>Penawaran otomatis</h2><p class="note">Penawaran otomatis saat ini untuk pekerjaan <b>Dinding saja</b>. Untuk ruangan penuh, harga plafon belum ada di daftar harga PBC.</p>';
      out.appendChild(box); return;
    }
    if (!Q.no) Q.no = nextNo();
    const hrg = HLAB.map(([k, t, u]) => `<div class="field"><label>${t} (Rp/${u})</label><input data-h="${k}" inputmode="numeric" value="${Q.harga[k]}"></div>`).join('');
    box.innerHTML = `<div class="num">PENAWARAN</div><h2>Penawaran otomatis</h2>
      <p class="sub">Volume diambil dari gambar kerja di atas (${m2(C.area / 100)} m² luas bersih). Dua paket (Standar &amp; Premium) untuk ${C.sy.nm.toLowerCase()}.</p>
      <label>Bahasa penawaran</label><div class="chips" style="margin-bottom:10px">${[['id', 'Indonesia'], ['en', 'English']].map(([k, t]) => `<button class="chip seri ${(Q.lang || 'id') === k ? 'on' : ''}" data-lang="${k}">${t}</button>`).join('')}</div>
      <div class="field"><label>Nama klien</label><input id="qNama" value="${esc(Q.nama)}" placeholder="mis. Ibu …"></div>
      <div class="field"><label>Lokasi</label><input id="qLok" value="${esc(Q.lokasi)}" placeholder="mis. Kerobokan, Badung, Bali"></div>
      <div class="grid3"><div class="field"><label>No. penawaran</label><input id="qNo" value="${esc(Q.no)}"></div><div class="field"><label>Lama kerja (hari)</label><input id="qLama" value="${esc(Q.lama)}"></div></div>
      <details style="margin:8px 0"><summary><b>Harga satuan</b> (tersimpan di HP ini)</summary><div style="margin-top:8px">${hrg}<button class="btn ghost sm" id="qReset">Kembalikan harga awal</button></div></details>
      <details style="margin:8px 0"><summary><b>Rekening &amp; tanda tangan</b> (sekali isi)</summary><div style="margin-top:8px">
        <div class="field"><label>Rekening pembayaran (mis. BCA 123… a.n. Norasen)</label><input id="qRek" value="${esc(Q.rek)}"></div>
        <label>Foto tanda tangan + stempel (PNG latar transparan lebih rapi)</label><input type="file" id="qTtd" accept="image/*">
        ${Q.ttd ? `<div style="margin:6px 0"><img src="${Q.ttd}" style="max-height:70px"> <button class="btn ghost sm" id="qTtdDel">Hapus</button></div>` : '<p class="note">Kalau kosong, kolom tanda tangan dibiarkan untuk tanda tangan basah.</p>'}
      </div></details>
      <button class="btn" id="qLihat">Lihat penawaran</button><div id="qPrev" style="margin-top:12px"></div>`;
    out.appendChild(box);
    const read = () => {
      Q.nama = $('qNama').value.trim(); Q.lokasi = $('qLok').value.trim(); Q.no = $('qNo').value.trim(); Q.lama = $('qLama').value.trim(); Q.rek = $('qRek').value.trim();
      box.querySelectorAll('[data-h]').forEach(i => { const v = parseInt(String(i.value).replace(/\D/g, ''), 10); if (isFinite(v)) Q.harga[i.dataset.h] = v; });
      save();
    };
    box.querySelectorAll('input:not([type=file])').forEach(i => i.addEventListener('change', read));
    box.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => { read(); Q.lang = b.dataset.lang; save(); box.querySelectorAll('[data-lang]').forEach(x => x.classList.toggle('on', x === b)); if ($('qPdf')) $('qLihat').click(); });
    $('qReset').onclick = () => { Q.harga = Object.assign({}, HARGA0); save(); card(C); };
    $('qTtd').onchange = e => {
      const f = e.target.files[0]; if (!f) return; const img = new Image(), fr = new FileReader();
      fr.onload = () => { img.onload = () => { const s = Math.min(1, 500 / img.width), cv = document.createElement('canvas'); cv.width = img.width * s; cv.height = img.height * s; cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); read(); Q.ttd = cv.toDataURL('image/png'); save(); card(C); }; img.src = fr.result; };
      fr.readAsDataURL(f);
    };
    if ($('qTtdDel')) $('qTtdDel').onclick = () => { read(); Q.ttd = ''; save(); card(C); };
    $('qLihat').onclick = async () => {
      read(); const b = $('qLihat'); b.disabled = true; b.textContent = 'Menyiapkan…';
      const pg = pages(C, await grab3D()), w = Math.min(760, box.clientWidth - 4), z = w / 794;
      $('qPrev').innerHTML = `<style>${CSS}</style>` + pg.map(h => `<div style="width:${w}px;height:${Math.round(1123 * z)}px;overflow:hidden;margin-bottom:10px;box-shadow:0 1px 6px rgba(0,0,0,.18)"><div style="zoom:${z}">${h}</div></div>`).join('')
        + `<button class="btn" id="qPdf">Unduh PDF penawaran</button>`;
      b.disabled = false; b.textContent = 'Lihat penawaran (perbarui)';
      $('qPdf').onclick = () => pdf(pg, $('qPdf'));
    };
  }

  async function pdf(pg, btn, pref) {
    const t = btn.textContent; btn.textContent = 'Menyiapkan PDF…'; btn.disabled = true;
    const host = document.createElement('div'); host.style.cssText = 'position:fixed;left:-10000px;top:0;width:794px;z-index:-1';
    host.innerHTML = `<style>${CSS}</style>` + pg.join(''); document.body.appendChild(host);
    try {
      await window.loadJS('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js');
      await window.loadJS('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
      await Promise.all([...host.querySelectorAll('img')].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
      const { jsPDF } = window.jspdf, doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
      const els = host.querySelectorAll('.qp');
      for (let i = 0; i < els.length; i++) {
        const cv = await window.html2canvas(els[i], { scale: 2.4, backgroundColor: '#ffffff', useCORS: true });
        if (i) doc.addPage('a4', 'portrait'); doc.addImage(cv.toDataURL('image/jpeg', 0.9), 'JPEG', 0, 0, 210, 297);
      }
      const nm = ((pref || (EN() ? 'PBC Quotation Soundproof Wall ' : 'PBC Penawaran Dinding Kedap Suara ')) + (Q.nama || T('Klien', 'Client')) + (Q.lokasi ? ' ' + Q.lokasi.split(',')[0] : '')).replace(/[^\w\- ]+/g, '').replace(/\s+/g, ' ').trim() + '.pdf';
      const blob = doc.output('blob');
      if (typeof window.saveFile === 'function') await window.saveFile(nm, blob); else doc.save(nm);
      const m = /PBC\/QTN\/(\d{4})\/(\d{3})/.exec(Q.no || ''); if (m) { Q.last = { mmyy: m[1], n: +m[2] }; save(); }
    } catch (e) { alert('PDF gagal dibuat: ' + (e && e.message || e)); }
    host.remove(); btn.textContent = t; btn.disabled = false;
  }


  // ================= PENAWARAN ACOUSTIC TREATMENT (wall panel, bass trap, plafon) =================
  // Harga diambil dari toko PBC Acoustic (acoustic.pratamabuild.id, tabel ac_product_prices), baca-saja.
  // Peta model aplikasi -> produk toko. pcs = jumlah keping toko per 1 unit di aplikasi.
  const MAP = {
    'p:kotak': { code: 'WP01', pcs: 1 }, 'p:lebar': { code: 'WP02', pcs: 1 }, 'p:hex': { code: 'WP03', pcs: 7, kp: ['heksagon', 'hexagons'] },
    'p:slat': { code: 'WP05', pcs: 1 }, 'p:arch': { code: 'WP07', pcs: 1 }, 'p:diag': { code: 'WP08', pcs: 4, kp: ['strip', 'strips'] },
    'p:tri': { code: 'WP12', pcs: 5, kp: ['segitiga', 'triangles'] }, 'p:tiles': { code: 'WP13', pcs: 9, kp: ['keping', 'tiles'] },
    'p:head': { code: 'WP19', pcs: 1 }, 't:chunk': { code: 'BT01', pcs: 1 }
  };
  const SHOP0 = { WP01: 650000, WP02: 650000, WP03: 110000, WP05: 1020000, WP07: 1450000, WP08: 210000, WP12: 90000, WP13: 110000, WP19: 1950000, BT01: 1150000 };
  let SHOP = Object.assign({}, SHOP0), SHOPSRC = 'cadangan';
  const KT = 'pbcak_qtn_t';
  let QT = { harga: {}, pasang: 0, mob: 700000, lama: '5–7' };
  try { const v = JSON.parse(localStorage.getItem(KT) || 'null'); if (v) QT = Object.assign(QT, v); } catch (e) {}
  const saveT = () => { try { localStorage.setItem(KT, JSON.stringify(QT)); } catch (e) {} };
  async function loadShop() {
    try {
      const u = 'https://kgepjieyvqgpjvqebrgb.supabase.co/rest/v1/ac_products?select=code,ac_product_variants(ac_product_prices(price_idr,valid_to))&is_active=eq.true';
      const r = await fetch(u, { headers: { apikey: 'sb_publishable_OQZdQV_QLozPk8aTDhvhkg_4IMOv7CE' } }); if (!r.ok) return;
      (await r.json()).forEach(p => { const pr = p.ac_product_variants.flatMap(v => v.ac_product_prices).filter(x => !x.valid_to).map(x => x.price_idr); if (pr.length) SHOP[p.code] = Math.min(...pr); });
      SHOPSRC = 'toko';
    } catch (e) {}
  }
  const g = n => { try { return eval(n); } catch (e) { return undefined; } }; // global lexical dari index.html (RES, ALL, PM, TM, CM, USE, S, V3)
  function tGroups(res) {
    const PM = g('PM'), TM = g('TM'), CM = g('CM'), H = res.H || g('S').H, out = {};
    res.items.forEach(it => {
      let key, nm, spec;
      if (it.t === 'panel' || it.t === 'diff') { const m = PM[it.m]; key = 'p:' + it.m + '|' + Math.round(it.w * 100) + '×' + Math.round(it.h * 100); nm = m; spec = `${Math.round(it.w * 100)} × ${Math.round(it.h * 100)} cm`; }
      else if (it.t === 'trap') { key = 't:' + it.m; nm = TM[it.m]; spec = ''; }
      else if (it.t === 'ceil') { key = 'c:' + it.m; nm = CM[it.m]; spec = it.m === 'cloud' ? '120 × 120 × 10 cm' : '120 × 60 × 5 cm'; }
      else return;
      (out[key] = out[key] || { key, base: key.split('|')[0], nm, spec, n: 0 }).n++;
    });
    return Object.values(out);
  }
  function unitPrice(base) {
    if (QT.harga[base] != null && QT.harga[base] !== '') return +QT.harga[base];
    const m = MAP[base]; return m && SHOP[m.code] ? SHOP[m.code] * m.pcs : 0;
  }
  function tPaket(res, kode, nama) {
    const rows = tGroups(res).map(gp => {
      const m = MAP[gp.base], nm = gp.nm ? gp.nm[EN() ? 'en' : 'id'] : gp.base;
      const isi = m && m.kp ? T(` — 1 set = ${m.pcs} ${m.kp[0]}`, ` — 1 set = ${m.pcs} ${m.kp[1]}`) : '';
      const kodeToko = m ? ` (${m.code})` : '';
      const jenis = gp.base[0] === 't' ? 'Bass trap · ' : gp.base[0] === 'c' ? T('Plafon · ', 'Ceiling · ') : '';
      return [`${jenis}${esc(nm)}${kodeToko}${gp.spec ? ', ' + gp.spec : ''}${isi}`, gp.n, T('unit', 'pcs'), unitPrice(gp.base), gp.base];
    });
    if (+QT.pasang) rows.push([T('Jasa pemasangan semua panel &amp; bass trap (rangka gantung, sekrup, perapian)', 'Installation of all panels &amp; bass traps (mounting, fixing, finishing)'), 1, 'ls', +QT.pasang, '']);
    if (+QT.mob) rows.push([T('Mobilisasi, pengiriman ke lokasi, proteksi area &amp; pembersihan', 'Mobilisation, delivery to site, area protection &amp; cleaning'), 1, 'ls', +QT.mob, '']);
    const tot = rows.reduce((a, r) => a + Math.round(r[1] * r[3]), 0);
    return { kode, judul: nama, rows, tot, kurang: rows.filter(r => !r[3]).map(r => r[0]) };
  }
  function tPages(img3d) {
    const S = g('S'), ALL = g('ALL'), USE = g('USE'), nama = esc(Q.nama || T('[Nama klien]', '[Client name]')), lok = esc(Q.lokasi || T('[Lokasi]', '[Location]')), no = esc(Q.no || nextNo());
    const PK = [['hemat', T('PAKET HEMAT', 'BUDGET PACKAGE')], ['std', T('PAKET STANDAR', 'STANDARD PACKAGE')], ['max', T('PAKET MAKSIMAL', 'MAXIMUM PACKAGE')]]
      .filter(([k]) => ALL && ALL[k]).map(([k, n], i) => Object.assign(tPaket(ALL[k], 'ABC'[i], n), { k, T1: ALL[k].T1 }));
    const fungsi = USE && USE[S.use] ? USE[S.use][EN() ? 'en' : 'id'] : '';
    const ukur = `${mt(S.W * 100)} × ${mt(S.D * 100)} m, ${T('tinggi', 'height')} ${mt(S.H * 100)} m`;
    const d0 = new Date(), d1 = new Date(Date.now() + 14 * 864e5), N = 3;
    const rt = P => P.T1 ? `${dec((P.T1[2] + P.T1[3]) / 2)} s` : '–';
    const p1 = `<div class="qp">${head(T('ACOUSTIC TREATMENT (PANEL AKUSTIK)', 'ACOUSTIC TREATMENT'))}
      <div class="pn"><div><h4>${T('DATA KLIEN', 'CLIENT')}</h4><small>${T('NAMA', 'NAME')}</small><p>${nama}</p><small>${T('PEKERJAAN', 'SCOPE')}</small><p>${T('Acoustic treatment', 'Acoustic treatment')} ${esc(fungsi).toLowerCase()}, ${ukur}</p><small>${T('LOKASI', 'LOCATION')}</small><p>${lok}</p></div>
      <div><h4>${T('DETAIL DOKUMEN', 'DOCUMENT DETAILS')}</h4><small>${T('NO. PENAWARAN', 'QUOTATION NO.')}</small><p>${no}</p><small>${T('TANGGAL', 'DATE')}</small><p>${tgl(d0)}</p><small>${T('BERLAKU SAMPAI', 'VALID UNTIL')}</small><p>${tgl(d1)}</p></div></div>
      <p style="margin:0 0 4px">${T('Dengan hormat, bersama ini kami sampaikan penawaran panel akustik untuk mengurangi gema dan menjernihkan suara di ruangan Anda. Jumlah dan posisi panel dihitung dari analisis akustik ruang PBC. Tersedia beberapa paket sesuai target hasil.',
        'Thank you for the opportunity. Please find below our quotation for acoustic panels to reduce echo and make sound clearer in your room. The number and position of panels come from the PBC room acoustic analysis. Several packages are offered to match the result you want.')}</p>
      ${PK.map(table).join('')}${foot(1, N)}</div>`;
    const t3 = P => { const a = Math.round(P.tot * 0.5), b = Math.round(P.tot * 0.3); return [P.tot, a, b, P.tot - a - b]; };
    const p2 = `<div class="qp">${head(`${no} · ${nama}`)}
      <div class="g2"><div><h5>${T('GAMBAR 3D PENATAAN PANEL', '3D VIEW OF PANEL LAYOUT')}</h5>${img3d ? `<img src="${img3d}" style="width:100%;border:1px solid #d5dbe6;border-radius:5px">` : `<p>${T('(gambar 3D tidak tersedia)', '(3D view not available)')}</p>`}</div>
      <div><h5>${T('DATA RUANG', 'ROOM DATA')}</h5><table><tr><td>${T('Fungsi ruang', 'Room use')}</td><td class="r">${esc(fungsi)}</td></tr><tr><td>${T('Ukuran dalam', 'Inside size')}</td><td class="r">${mt(S.W * 100)} × ${mt(S.D * 100)} m</td></tr><tr><td>${T('Tinggi plafon', 'Ceiling height')}</td><td class="r">${mt(S.H * 100)} m</td></tr>
      ${PK.map(P => `<tr><td>${T('Waktu gema (RT60) setelah', 'Reverb time (RT60) after')} — ${P.kode}</td><td class="r">±${rt(P)}</td></tr>`).join('')}</table>
      <p style="font-size:9.5px;color:#555">${T('Waktu gema adalah perkiraan dari analisis PBC, termasuk perabot umum sesuai fungsi ruang; diukur ulang setelah pemasangan.', 'Reverb times are estimates from the PBC analysis, including typical furniture for the room use; measured again after installation.')}</p></div></div>
      <h5>${T('RINGKASAN PILIHAN &amp; TAHAP PEMBAYARAN', 'PACKAGE SUMMARY &amp; PAYMENT STAGES')}</h5><table><tr class="th"><td class="c">${T('Kode', 'Code')}</td><td>${T('Paket', 'Package')}</td><td class="r">${T('Total Harga', 'Total')}</td><td class="r">${T('Tahap', 'Stage')} 1 · 50%</td><td class="r">${T('Tahap', 'Stage')} 2 · 30%</td><td class="r">${T('Tahap', 'Stage')} 3 · 20%</td></tr>
      ${PK.map(P => `<tr><td class="c">${P.kode}</td><td>${P.judul}</td>${t3(P).map(x => `<td class="r">${rp(x)}</td>`).join('')}</tr>`).join('')}</table>
      <p style="margin-top:6px">${T('Pilih salah satu paket. Paket dengan lebih banyak panel menurunkan gema lebih banyak; paket yang kami sarankan ditandai saat survei sesuai kebutuhan ruang Anda.', 'Please choose one package. Packages with more panels reduce echo further; we will recommend the right one for your room during the survey.')}</p>${foot(2, N)}</div>`;
    const rek = Q.rek ? T(`Transfer ke ${esc(Q.rek)}, atau QRIS PBC.`, `Bank transfer to ${esc(Q.rek)}, or PBC QRIS.`) : T('Transfer ke rekening PBC (dikirim bersama invoice), atau QRIS PBC.', 'Bank transfer to the PBC account (sent with the invoice), or PBC QRIS.');
    const cat = EN() ? ['Panel prices follow the PBC Acoustic price list; panels are made to order in our workshop.', 'Fabric and wood colours are chosen by the client from the PBC samples before production.', 'Panel positions follow the 3D layout and are confirmed on site before installation.', 'Wall soundproofing (blocking sound to/from other rooms) is not included; acoustic panels reduce echo inside the room.', `Production and installation about ${esc(QT.lama || '5–7')} working days after the down payment.`]
      : ['Harga panel mengikuti daftar harga PBC Acoustic; panel dibuat sesuai pesanan di workshop PBC.', 'Warna kain dan kayu dipilih klien dari contoh warna PBC sebelum produksi.', 'Posisi panel mengikuti gambar 3D dan dicek ulang di lokasi sebelum dipasang.', 'Kedap suara dinding (menahan suara keluar/masuk ruangan) tidak termasuk; panel akustik mengurangi gema di dalam ruangan.', `Produksi dan pemasangan ±${esc(QT.lama || '5–7')} hari kerja setelah uang muka diterima.`];
    const bay = EN() ? ['Stage 1 · 50% down payment before production starts.', 'Stage 2 · 30% when the panels are finished and ready for delivery.', 'Stage 3 · 20% after installation and handover.', rek, 'Final price; PBC is not VAT-registered, so no VAT is charged.']
      : ['Tahap 1 · 50% uang muka sebelum produksi dimulai.', 'Tahap 2 · 30% saat panel selesai diproduksi dan siap kirim.', 'Tahap 3 · 20% setelah terpasang dan serah terima.', rek, 'Harga final; PBC belum PKP sehingga tidak dikenakan PPN.'];
    const li = a => `<ol>${a.map(x => `<li>${x}</li>`).join('')}</ol>`;
    const p3 = `<div class="qp">${head(`${no} · ${nama}`)}
      <div class="g2"><div><h5>${T('LINGKUP &amp; CATATAN', 'SCOPE &amp; NOTES')}</h5>${li(cat)}</div>
      <div><h5>${T('PEMBAYARAN', 'PAYMENT')}</h5>${li(bay)}
      <h5>${T('YANG PERLU DISIAPKAN KLIEN', 'CLIENT TO PROVIDE')}</h5>${li([T('Dinding siap dipasang (kering, tidak lembap), akses listrik untuk alat kerja.', 'Walls ready for mounting (dry, no damp) and a power supply for tools.')])}</div></div>
      <div class="g2" style="margin-top:34px;text-align:center"><div><b>PRATAMA BUILD &amp; CONSTRUCTION</b><div style="height:110px;display:flex;align-items:center;justify-content:center">${Q.ttd ? `<img src="${Q.ttd}" style="max-height:105px;max-width:220px">` : ''}</div>Norasen – Managing Director</div>
      <div><b>${T('DISETUJUI KLIEN', 'APPROVED BY CLIENT')}</b><div style="margin-top:4px">${T('Pilihan paket', 'Package chosen')}: ${PK.map(P => P.kode).join(' / ')} *</div><div style="height:88px"></div>${nama}</div></div>
      <p style="font-size:8.5px;color:#666;margin-top:10px">* ${T('coret yang tidak dipilih', 'cross out the ones not chosen')}</p>${foot(3, N)}</div>`;
    return { pg: [p1, p2, p3], PK };
  }
  async function grabV3() {
    try { const V3 = g('V3'); if (V3 && V3.draw) V3.draw(); const cv = document.getElementById('v3'); return cv ? cv.toDataURL('image/jpeg', 0.9) : ''; } catch (e) { return ''; }
  }
  async function tCard() {
    const out = $('out'), ALL = g('ALL'); if (!out || !ALL) return;
    let box = $('qtnTCard'); if (box) box.remove();
    box = document.createElement('section'); box.className = 'card'; box.id = 'qtnTCard';
    if (!Q.no) Q.no = nextNo();
    const bases = {}; ['hemat', 'std', 'max'].forEach(k => ALL[k] && tGroups(ALL[k]).forEach(gp => { bases[gp.base] = gp; }));
    const hrg = Object.values(bases).map(gp => { const m = MAP[gp.base], v = unitPrice(gp.base), nm = gp.nm ? gp.nm.id : gp.base;
      return `<div class="field"><label>${esc(nm)}${m ? ` · ${m.code}${m.pcs > 1 ? ` × ${m.pcs}` : ''}` : ' · <b style="color:#c62828">belum ada di toko — isi harga</b>'} (Rp/unit)</label><input data-th="${gp.base}" inputmode="numeric" value="${v || ''}" placeholder="0"></div>`; }).join('');
    box.innerHTML = `<div class="num">PENAWARAN</div><h2>Penawaran otomatis</h2>
      <p class="sub">Jumlah panel diambil dari hasil analisis di atas, untuk semua paket (Hemat, Standar, Maksimal). Harga dari toko PBC Acoustic${SHOPSRC === 'toko' ? '' : ' (data cadangan — toko tidak terjangkau)'}.</p>
      <label>Bahasa penawaran</label><div class="chips" style="margin-bottom:10px">${[['id', 'Indonesia'], ['en', 'English']].map(([k, t]) => `<button class="chip seri ${(Q.lang || 'id') === k ? 'on' : ''}" data-tlang="${k}">${t}</button>`).join('')}</div>
      <div class="field"><label>Nama klien</label><input id="tNama" value="${esc(Q.nama)}"></div>
      <div class="field"><label>Lokasi</label><input id="tLok" value="${esc(Q.lokasi)}"></div>
      <div class="grid3"><div class="field"><label>No. penawaran</label><input id="tNo" value="${esc(Q.no)}"></div><div class="field"><label>Lama kerja (hari)</label><input id="tLama" value="${esc(QT.lama)}"></div></div>
      <details style="margin:8px 0" ${Object.values(bases).some(gp => !unitPrice(gp.base)) ? 'open' : ''}><summary><b>Harga per unit</b> (dari toko; bisa diubah, tersimpan di HP ini)</summary><div style="margin-top:8px">${hrg}
        <div class="field"><label>Jasa pemasangan (Rp, total; kosongkan bila sudah termasuk harga panel)</label><input id="tPasang" inputmode="numeric" value="${+QT.pasang || ''}" placeholder="0"></div>
        <div class="field"><label>Mobilisasi &amp; pengiriman (Rp)</label><input id="tMob" inputmode="numeric" value="${+QT.mob || ''}"></div>
        <button class="btn ghost sm" id="tReset">Kembalikan harga toko</button></div></details>
      <p class="note">Rekening &amp; tanda tangan memakai isian yang sama dengan penawaran kedap suara.</p>
      <button class="btn" id="tLihat">Lihat penawaran</button><div id="tPrev" style="margin-top:12px"></div>`;
    out.appendChild(box);
    const num = v => { const n = parseInt(String(v).replace(/\D/g, ''), 10); return isFinite(n) ? n : 0; };
    const read = () => {
      Q.nama = $('tNama').value.trim(); Q.lokasi = $('tLok').value.trim(); Q.no = $('tNo').value.trim(); QT.lama = $('tLama').value.trim();
      box.querySelectorAll('[data-th]').forEach(i => { const b = i.dataset.th, v = num(i.value), def = (MAP[b] && SHOP[MAP[b].code] ? SHOP[MAP[b].code] * MAP[b].pcs : 0); if (v && v !== def) QT.harga[b] = v; else delete QT.harga[b]; });
      QT.pasang = num($('tPasang').value); QT.mob = num($('tMob').value); save(); saveT();
    };
    box.querySelectorAll('input').forEach(i => i.addEventListener('change', read));
    $('tReset').onclick = () => { QT.harga = {}; saveT(); tCard(); };
    box.querySelectorAll('[data-tlang]').forEach(b => b.onclick = () => { read(); Q.lang = b.dataset.tlang; save(); box.querySelectorAll('[data-tlang]').forEach(x => x.classList.toggle('on', x === b)); if ($('tPdf')) $('tLihat').click(); });
    $('tLihat').onclick = async () => {
      read(); const b = $('tLihat'); b.disabled = true; b.textContent = 'Menyiapkan…';
      const { pg, PK } = tPages(await grabV3()), w = Math.min(760, box.clientWidth - 4), z = w / 794;
      const kurang = [...new Set(PK.flatMap(P => P.kurang))];
      $('tPrev').innerHTML = (kurang.length ? `<div class="prob"><b>Harga belum diisi</b><span>${kurang.join('<br>')}</span></div>` : '') + `<style>${CSS}</style>`
        + pg.map(h => `<div style="width:${w}px;height:${Math.round(1123 * z)}px;overflow:hidden;margin-bottom:10px;box-shadow:0 1px 6px rgba(0,0,0,.18)"><div style="zoom:${z}">${h}</div></div>`).join('')
        + `<button class="btn" id="tPdf">Unduh PDF penawaran</button>`;
      b.disabled = false; b.textContent = 'Lihat penawaran (perbarui)';
      $('tPdf').onclick = () => { if (kurang.length && !confirm('Masih ada harga yang kosong. Tetap unduh?')) return; pdf(pg, $('tPdf'), EN() ? 'PBC Quotation Acoustic Treatment ' : 'PBC Penawaran Acoustic Treatment '); };
    };
  }

  // muncul setiap kali gambar kerja selesai dibuat
  function hook() {
    const out = $('kedapOut'); if (!out || !window.PBCKedap) return setTimeout(hook, 300);
    new MutationObserver(() => {
      if (out.querySelector('#qtnCard') || !out.querySelector('#kdPdf')) return;
      try { card(window.PBCKedap.compute()); } catch (e) { console.error(e); }
    }).observe(out, { childList: true });
    const o2 = $('out');
    if (o2) { loadShop(); new MutationObserver(() => { if (o2.querySelector('#qtnTCard') || !g('RES')) return; tCard(); }).observe(o2, { childList: true }); }
  }
  window.PBCPenawaran = { pages, paket, q: () => Q, tPages, tGroups, shop: () => SHOP };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hook); else hook();
})();
