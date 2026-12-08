// Halaman Statistik publik AK-1 — hanya menampilkan angka gabungan dari server.
// Alamat WEB_APP_URL HARUS sama dengan yang di js/api.js.
(function () {
  'use strict';
  const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbyXmh0laoRlJx1GkeyWUGp6HF4pQTqIggUzSQ6u-ye2WletvIsFLQFLukH_5VBBiR0C/exec";
  const TIMEOUT_MS = 30000;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const rb = (n) => Number(n || 0).toLocaleString('id-ID');
  const judulKec = (n) => String(n).toLowerCase().replace(/(^|[\s-])([a-z])/g, (m, a, b) => a + b.toUpperCase());

  async function ambil(tahun) {
    const kontrol = new AbortController();
    const timer = setTimeout(() => kontrol.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(WEB_APP_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // hindari preflight CORS di Apps Script
        body: JSON.stringify({ tipe_submit: 'statistik_publik', tahun: tahun || '' }),
        signal: kontrol.signal
      });
      return await res.json();
    } catch (err) {
      throw new Error(err.name === 'AbortError'
        ? 'Waktu tunggu habis. Periksa sinyal Anda lalu coba lagi.'
        : 'Tidak bisa terhubung ke server. Periksa sinyal Anda lalu coba lagi.');
    } finally { clearTimeout(timer); }
  }

  function barisLP(label, L, P, ekstra) {
    const t = L + P, mx = barisLP.mx || 1;
    return '<div class="st-baris"><div class="st-baris-atas"><span>' + esc(label) + '</span><span class="m"><span style="color:var(--l)">L ' + rb(L) + '</span> · <span style="color:var(--p)">P ' + rb(P) + '</span> · <b>' + rb(t) + '</b>' + (ekstra ? '<br>' + esc(ekstra) : '') + '</span></div>' +
      '<div class="st-bar" role="img" aria-label="' + esc(label) + ': laki-laki ' + L + ', perempuan ' + P + '"><i class="l" style="width:' + (L / mx * 100) + '%"></i><i class="p" style="width:' + (P / mx * 100) + '%"></i></div></div>';
  }
  function daftarLP(el, baris) {
    barisLP.mx = Math.max.apply(null, baris.map((r) => r.L + r.P).concat([1]));
    el.innerHTML = baris.length ? baris.map((r) => barisLP(r.label, r.L, r.P, r.ekstra)).join('') : '<p class="st-kosong">Belum ada data.</p>';
  }
  function donat(el, item) {
    const tot = item.reduce((a, x) => a + x.n, 0);
    let acc = 0;
    const grad = tot ? item.map((x) => { const a = acc / tot * 360; acc += x.n; return x.c + ' ' + a + 'deg ' + (acc / tot * 360) + 'deg'; }).join(',') : 'var(--chip-bg) 0 360deg';
    el.innerHTML = '<div class="st-donat"><div class="d" style="background:conic-gradient(' + grad + ')" role="img" aria-label="' + item.map((x) => esc(x.l) + ' ' + x.n).join(', ') + '"><span>' + rb(tot) + '</span></div><ul>' +
      item.map((x) => '<li><i class="st-sw" style="background:' + x.c + ';margin-left:0"></i>' + esc(x.l) + ' <b>' + rb(x.n) + '</b>' + (tot ? ' <span class="pt-meta">(' + Math.round(x.n / tot * 100) + '%)</span>' : '') + '</li>').join('') + '</ul></div>';
  }

  function gambar(D) {
    $('diperbarui').textContent = D.diperbarui ? 'Diperbarui ' + D.diperbarui + ' WITA' : '';
    const tersedia = D.tahun_tersedia && D.tahun_tersedia.length ? D.tahun_tersedia : [D.tahun];
    const sel = $('selTahun');
    sel.innerHTML = tersedia.map((t) => '<option' + (t === D.tahun ? ' selected' : '') + '>' + esc(t) + '</option>').join('');
    sel.disabled = false;

    $('kpi').innerHTML = [[D.total_tahun, 'Pelamar tahun ' + D.tahun], [D.total_semua, 'Pelamar semua tahun'], [D.jenis.baru, 'Pendaftaran baru ' + D.tahun], [D.jenis.perpanjangan, 'Perpanjangan ' + D.tahun]]
      .map((x) => '<div class="k"><div class="n">' + rb(x[0]) + '</div><div class="t">' + esc(x[1]) + '</div></div>').join('');

    daftarLP($('perTahun'), D.per_tahun.slice().reverse().map((x) => ({ label: x.tahun, L: x.L, P: x.P, ekstra: 'baru ' + rb(x.baru) + ' · perpanjangan ' + rb(x.perpanjangan) })));

    $('jdBulan').textContent = 'Pelamar per bulan — ' + D.tahun;
    const mx = Math.max.apply(null, D.per_bulan.map((m) => m.total).concat([1]));
    $('perBulan').innerHTML = D.per_bulan.map((m, i) => {
      const h = Math.round(m.total / mx * 140);
      return '<div class="c"><div class="v">' + (m.total || '') + '</div><div class="b" style="height:' + h + 'px" role="img" aria-label="' + BLN[i] + ': ' + m.total + ' pelamar"><div class="l" style="flex:' + m.L + '"></div><div class="p" style="flex:' + m.P + '"></div></div><div class="x">' + BLN[i] + '</div></div>';
    }).join('');

    donat($('donatJk'), [{ l: 'Laki-laki', n: D.jk.L, c: 'var(--l)' }, { l: 'Perempuan', n: D.jk.P, c: 'var(--p)' }]);
    donat($('donatJenis'), [{ l: 'Baru', n: D.jenis.baru, c: 'var(--blue-deep)' }, { l: 'Perpanjangan', n: D.jenis.perpanjangan, c: 'var(--cyan)' }]);

    // Perbandingan antar tahun
    const B = D.banding, n = B.tahun.length;
    const WARNA = ['#0A5FA8', '#E08A00', '#0FA3B1', '#8A6FD1', '#6B7C8C', '#B26A00'];
    const wr = (i) => WARNA[(n - 1 - i) % WARNA.length];   // tahun terbaru = warna pertama
    $('bdLegenda').innerHTML = B.tahun.map((t, i) => '<span><i class="st-sw" style="background:' + wr(i) + '"></i>' + esc(t) + '</span>').join('');
    const mxB = Math.max.apply(null, [].concat.apply([], B.bulan).concat([1]));
    $('bdBulan').innerHTML = BLN.map((b, m) => '<div class="g"><div class="bars" role="img" aria-label="' + b + ': ' + B.tahun.map((t, i) => t + ' ' + B.bulan[i][m]).join(', ') + '">' +
      B.tahun.map((t, i) => '<i title="' + esc(t) + ' ' + b + ': ' + B.bulan[i][m] + '" style="height:' + Math.round(B.bulan[i][m] / mxB * 140) + 'px;background:' + wr(i) + '"></i>').join('') + '</div><div class="x">' + b + '</div></div>').join('');
    const selisih = (a, c) => { const d = a - c, p = c ? Math.round(d / c * 100) : null; return '<span class="' + (d > 0 ? 'st-naik' : d < 0 ? 'st-turun' : '') + '">' + (d > 0 ? '+' : '') + rb(d) + (p === null ? '' : ' (' + (d > 0 ? '+' : '') + p + '%)') + '</span>'; };
    const totTh = D.per_tahun;
    $('bdTabel').innerHTML = '<thead><tr><th scope="col">Tahun</th><th scope="col">Total</th><th scope="col">Selisih vs tahun lalu</th></tr></thead><tbody>' +
      totTh.map((x, i) => '<tr><th scope="row" style="text-align:left;color:inherit;font-size:13px">' + esc(x.tahun) + '</th><td><b>' + rb(x.total) + '</b></td><td>' + (i ? selisih(x.total, totTh[i - 1].total) : '—') + '</td></tr>').join('') + '</tbody>';

    $('bdKec').innerHTML = '<thead><tr><th scope="col">Kecamatan</th>' + B.tahun.map((t) => '<th scope="col">' + esc(t) + '</th>').join('') + '<th scope="col">Selisih</th></tr></thead><tbody>' +
      B.kecamatan.map((k) => '<tr><th scope="row" style="text-align:left;color:inherit;font-size:13px">' + esc(judulKec(k.nama)) + '</th>' + k.per.map((v) => '<td>' + rb(v) + '</td>').join('') + '<td>' + (n > 1 ? selisih(k.per[n - 1], k.per[n - 2]) : '—') + '</td></tr>').join('') + '</tbody>';

    // Kecamatan: seluruh 8 kecamatan Wakatobi, diurutkan dari terbanyak.
    $('jdKec').textContent = 'Pelamar per kecamatan — ' + D.tahun;
    const kec = D.kecamatan.slice().sort((a, b) => b.total - a.total);
    const mxK = Math.max.apply(null, kec.map((k) => k.total).concat([1]));
    $('kecBar').innerHTML = kec.map((k) => '<div class="st-baris"><div class="st-baris-atas"><span>Kec. ' + esc(judulKec(k.nama)) + '</span><b>' + rb(k.total) + '</b></div><div class="st-bar"><i class="t" style="width:' + (k.total / mxK * 100) + '%"></i></div></div>').join('');
    const mxC = Math.max.apply(null, kec.map((k) => Math.max.apply(null, k.bulan)).concat([1]));
    $('kecTabel').innerHTML = '<thead><tr><th scope="col">Kecamatan</th>' + BLN.map((b) => '<th scope="col">' + b + '</th>').join('') + '<th scope="col">Total</th></tr></thead><tbody>' +
      kec.map((k) => '<tr><th scope="row" style="text-align:left;color:inherit;font-size:13px">' + esc(judulKec(k.nama)) + '</th>' + k.bulan.map((v) => {
        const a = v ? 0.12 + 0.6 * v / mxC : 0;
        return '<td style="background:rgba(10,95,168,' + a + ');' + (v / mxC > 0.6 ? 'color:#fff' : '') + '">' + (v || '') + '</td>';
      }).join('') + '<td class="tot">' + rb(k.total) + '</td></tr>').join('') + '</tbody>';

    daftarLP($('pendTertinggi'), (D.pendidikan_tertinggi || []).map((r) => ({ label: r.label, L: r.L, P: r.P })));
    daftarLP($('pend'), D.pendidikan.map((r) => ({ label: r.label, L: r.L, P: r.P })));
    daftarLP($('usia'), D.usia.map((r) => ({ label: r.label, L: r.L, P: r.P })));
  }

  async function muat(tahun) {
    $('pesan').hidden = true; $('muat').hidden = false; $('isi').hidden = true;
    try {
      const D = await ambil(tahun);
      if (D.status !== 'success') throw new Error(D.message || 'Statistik belum bisa dimuat.');
      gambar(D);
      $('isi').hidden = false;
    } catch (e) {
      $('pesan').textContent = e.message; $('pesan').hidden = false;
    } finally { $('muat').hidden = true; }
  }

  $('selTahun').addEventListener('change', (e) => muat(e.target.value));
  muat('');
})();
