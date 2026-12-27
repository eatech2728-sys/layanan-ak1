// Halaman Kritik, Saran & Pengaduan: kirim masukan dan cek tanggapan lewat nomor tiket.
// Server: tipe_submit 'pengaduan_kirim' dan 'pengaduan_cek' (32_Pengaduan.gs).
(function () {
  'use strict';
  var WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbyXmh0laoRlJx1GkeyWUGp6HF4pQTqIggUzSQ6u-ye2WletvIsFLQFLukH_5VBBiR0C/exec';
  var TIMEOUT_MS = 30000;
  var KUNCI_RIWAYAT = 'pgd_tiket';
  var mulaiIsi = Date.now();
  var $ = function (id) { return document.getElementById(id); };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  async function kirim(payload) {
    var kontrol = new AbortController();
    var timer = setTimeout(function () { kontrol.abort(); }, TIMEOUT_MS);
    try {
      var res = await fetch(WEB_APP_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },   // hindari preflight CORS di Apps Script
        body: JSON.stringify(payload),
        signal: kontrol.signal
      });
      return await res.json();
    } catch (err) {
      throw new Error(err.name === 'AbortError'
        ? 'Waktu tunggu habis. Periksa sinyal Anda lalu coba lagi.'
        : 'Tidak bisa terhubung ke server. Periksa sinyal Anda lalu coba lagi.');
    } finally { clearTimeout(timer); }
  }

  function pesan(el, teks) { el.textContent = teks || ''; el.hidden = !teks; }

  // ---------- riwayat tiket di perangkat ----------
  function bacaRiwayat() { try { return JSON.parse(localStorage.getItem(KUNCI_RIWAYAT) || '[]'); } catch (e) { return []; } }
  function simpanRiwayat(tiket, jenis) {
    try {
      var d = bacaRiwayat().filter(function (x) { return x.t !== tiket; });
      d.unshift({ t: tiket, j: jenis, w: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) });
      localStorage.setItem(KUNCI_RIWAYAT, JSON.stringify(d.slice(0, 10)));
    } catch (e) { /* penyimpanan dimatikan: abaikan */ }
  }
  function gambarRiwayat() {
    var d = bacaRiwayat();
    $('pgRiwayat').hidden = !d.length;
    $('pgRiwayatDaftar').innerHTML = d.map(function (x) {
      return '<li><button type="button" data-t="' + esc(x.t) + '">' + esc(x.t) + '</button><span>' + esc(x.j) + ' · ' + esc(x.w) + '</span></li>';
    }).join('');
  }

  // ---------- tab ----------
  function pilihTab(cek) {
    $('tabKirim').classList.toggle('on', !cek); $('tabKirim').setAttribute('aria-selected', String(!cek));
    $('tabCek').classList.toggle('on', cek); $('tabCek').setAttribute('aria-selected', String(cek));
    $('panelKirim').hidden = cek; $('panelCek').hidden = !cek;
    if (cek) gambarRiwayat();
  }
  $('tabKirim').addEventListener('click', function () { pilihTab(false); });
  $('tabCek').addEventListener('click', function () { pilihTab(true); });

  // ---------- kirim ----------
  $('pgIsi').addEventListener('input', function () { $('pgHitung').textContent = this.value.length + '/1500'; });

  $('formKirim').addEventListener('submit', async function (e) {
    e.preventDefault();
    var isi = $('pgIsi').value.trim(), kontak = $('pgKontak').value.trim();
    pesan($('pgPesan'), '');
    if (isi.length < 20) return pesan($('pgPesan'), 'Isi minimal 20 karakter agar petugas memahami maksud Anda.');
    if (kontak && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(kontak) && !/^\+?\d{9,15}$/.test(kontak.replace(/[\s-]/g, ''))) {
      return pesan($('pgPesan'), 'Kontak harus berupa nomor WhatsApp (9–15 angka) atau alamat email yang benar, atau kosongkan.');
    }
    var btn = $('pgKirim');
    btn.disabled = true; btn.textContent = 'Mengirim…';
    try {
      var h = await kirim({
        tipe_submit: 'pengaduan_kirim',
        jenis: $('pgJenis').value, layanan: $('pgLayanan').value, isi: isi,
        nama: $('pgNama').value.trim(), kontak: kontak,
        hp: $('pgJebak').value, lama: Date.now() - mulaiIsi
      });
      if (h.status !== 'success') { pesan($('pgPesan'), h.message || 'Gagal mengirim. Coba lagi.'); return; }
      simpanRiwayat(h.tiket, $('pgJenis').value);
      $('pgTiket').textContent = h.tiket;
      $('formKirim').hidden = true;
      $('pgSukses').hidden = false;
      $('panelKirim').querySelector('h1').scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (err) {
      pesan($('pgPesan'), err.message);
    } finally { btn.disabled = false; btn.textContent = 'Kirim'; }
  });

  $('pgSalin').addEventListener('click', function () {
    var t = $('pgTiket').textContent, b = this;
    function ok() { b.textContent = 'Tersalin ✓'; setTimeout(function () { b.textContent = 'Salin nomor tiket'; }, 1800); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, function () { b.textContent = 'Tekan lama nomor di atas untuk menyalin'; });
    else b.textContent = 'Tekan lama nomor di atas untuk menyalin';
  });
  $('pgLagi').addEventListener('click', function () {
    $('formKirim').reset(); $('pgHitung').textContent = '0/1500';
    $('formKirim').hidden = false; $('pgSukses').hidden = true; mulaiIsi = Date.now();
  });

  // ---------- cek tanggapan ----------
  async function cek(tiket) {
    tiket = String(tiket || '').trim().toUpperCase();
    pesan($('pgCekPesan'), ''); $('pgCekHasil').hidden = true;
    if (!/^PGD-\d{4}-[A-Z0-9]{4}$/.test(tiket)) return pesan($('pgCekPesan'), 'Format nomor tiket tidak sesuai. Contoh: PGD-2701-AB3K');
    var btn = $('pgCekBtn');
    btn.disabled = true; btn.textContent = 'Memeriksa…';
    try {
      var h = await kirim({ tipe_submit: 'pengaduan_cek', tiket: tiket });
      if (h.status !== 'success') return pesan($('pgCekPesan'), h.message || 'Gagal memeriksa. Coba lagi.');
      if (!h.ditemukan) return pesan($('pgCekPesan'), 'Nomor tiket tidak ditemukan. Periksa kembali penulisannya.');
      var selesai = h.status_tiket === 'Selesai';
      $('pgCekHasil').innerHTML = '<div class="pg-hasil"><div class="pt-row"><div><div class="pt-reg">' + esc(h.tiket) + '</div>' +
        '<div class="pt-meta">' + esc(h.jenis) + ' · ' + esc(h.layanan) + ' · ' + esc(h.tanggal) + '</div></div>' +
        '<span class="pt-chip' + (selesai ? ' ok' : '') + '">' + esc(h.status_tiket) + '</span></div>' +
        (h.tanggapan
          ? '<p class="pg-tanggapan"><strong>Tanggapan petugas' + (h.tgl_tanggapan ? ' (' + esc(h.tgl_tanggapan) + ')' : '') + ':</strong><br>' + esc(h.tanggapan) + '</p>'
          : '<p class="pg-menunggu">Belum ada tanggapan. Petugas akan memeriksa masukan Anda pada jam kerja (Senin–Jumat, 08.00–16.00 WITA).</p>') + '</div>';
      $('pgCekHasil').hidden = false;
    } catch (err) {
      pesan($('pgCekPesan'), err.message);
    } finally { btn.disabled = false; btn.textContent = 'Cek'; }
  }
  $('formCek').addEventListener('submit', function (e) { e.preventDefault(); cek($('pgCekTiket').value); });
  $('pgRiwayatDaftar').addEventListener('click', function (e) {
    var b = e.target.closest('[data-t]'); if (!b) return;
    $('pgCekTiket').value = b.getAttribute('data-t'); cek(b.getAttribute('data-t'));
  });
  if (/#cek/.test(location.hash)) pilihTab(true);
})();
