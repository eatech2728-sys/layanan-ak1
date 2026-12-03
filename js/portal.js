// Portal Pemohon AK-1 — masuk dengan NIK + tanggal lahir.
// Alamat WEB_APP_URL HARUS sama dengan yang di js/api.js (tidak memakai api.js
// karena file itu juga memuat nomor registrasi dan elemen form yang tidak ada di sini).
(function () {
  'use strict';
  const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbyXmh0laoRlJx1GkeyWUGp6HF4pQTqIggUzSQ6u-ye2WletvIsFLQFLukH_5VBBiR0C/exec";
  const TIMEOUT_MS = 30000;
  const $ = (id) => document.getElementById(id);

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  const BULAN = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  function tglIndo(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    return m ? (+m[3]) + ' ' + BULAN[+m[2] - 1] + ' ' + m[1] : (iso || '-');
  }
  function kelasStatus(s) {
    s = String(s || '').toLowerCase();
    if (/selesai|siap|diverifikasi|disetujui|terbit/.test(s)) return 'ok';
    if (/tolak|perbaik|kurang|gagal/.test(s)) return 'bad';
    return '';
  }

  let dataTerakhir = null;

  function tampilkanPesan(teks) {
    const el = $('pesanMasuk');
    el.textContent = teks || '';
    el.hidden = !teks;
  }

  async function masuk(e) {
    e.preventDefault();
    const nik = $('inNik').value.replace(/\D/g, '');
    const tgl = $('inTgl').value;
    if (nik.length !== 16) return tampilkanPesan('NIK harus 16 digit angka.');
    if (!tgl) return tampilkanPesan('Isi tanggal lahir Anda.');
    tampilkanPesan('');
    const btn = $('btnMasuk');
    btn.disabled = true; btn.textContent = 'Memeriksa…';
    const kontrol = new AbortController();
    const timer = setTimeout(() => kontrol.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(WEB_APP_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // hindari preflight CORS di Apps Script
        body: JSON.stringify({ tipe_submit: 'portal_masuk', nik: nik, tgl_lahir: tgl }),
        signal: kontrol.signal
      });
      const hasil = await res.json();
      if (hasil.status === 'success') {
        dataTerakhir = hasil;
        $('inNik').value = ''; $('inTgl').value = '';
        tampilkanDasbor(hasil);
      } else {
        tampilkanPesan(hasil.message || 'Gagal masuk. Coba lagi.');
      }
    } catch (err) {
      tampilkanPesan(err.name === 'AbortError'
        ? 'Waktu tunggu habis. Periksa sinyal Anda lalu coba lagi.'
        : 'Tidak bisa terhubung ke server. Periksa sinyal Anda lalu coba lagi.');
    } finally {
      clearTimeout(timer);
      btn.disabled = false; btn.textContent = 'Masuk';
    }
  }

  function tampilkanDasbor(d) {
    const p = d.profil || {};
    $('hNama').textContent = p.nama || '-';
    $('hMeta').textContent = 'NIK ' + (p.nik_samar || '-');

    // Masa berlaku
    const m = d.masa_berlaku;
    $('kartuMasa').hidden = !m;
    if (m) {
      const totalHari = 365 * 2; // hanya untuk tampilan bar
      const sisa = m.sisa_hari;
      $('masaBig').textContent = sisa > 0 ? sisa + ' hari lagi' : 'Masa berlaku berakhir';
      $('masaKet').textContent = (sisa > 0 ? 'Berlaku sampai ' : 'Berakhir pada ') + m.berlaku_sampai + '.';
      const bar = $('masaBar');
      const persen = Math.max(0, Math.min(100, (sisa / totalHari) * 100));
      bar.parentElement.className = 'pt-bar' + (sisa <= 0 ? ' bad' : sisa < 60 ? ' warn' : '');
      requestAnimationFrame(() => { bar.style.width = persen + '%'; });
      $('btnPerpanjang').hidden = !m.boleh_perpanjang;
    }

    // Riwayat
    $('daftarPengajuan').innerHTML = (d.pengajuan || []).map((x) =>
      '<li><div class="pt-row"><div><div class="pt-reg">' + esc(x.no_reg) + '</div>' +
      '<div class="pt-meta">' + esc(x.jenis) + ' · ' + esc(x.tanggal_reg) +
      (x.no_reg_lama ? ' · No. lama ' + esc(x.no_reg_lama) : '') + '</div></div>' +
      '<span class="pt-chip ' + kelasStatus(x.status_proses) + '">' + esc(x.status_proses) + '</span></div>' +
      (x.catatan_admin ? '<p class="pt-catatan">' + esc(x.catatan_admin) + '</p>' : '') + '</li>'
    ).join('') || '<li class="pt-meta">Belum ada pengajuan.</li>';

    // Data saya
    const baris = [
      ['Nama', p.nama], ['Tempat, tanggal lahir', (p.tempat_lahir || '-') + ', ' + tglIndo(p.tanggal_lahir)],
      ['Jenis kelamin', p.jenis_kelamin], ['Domisili', p.domisili], ['WhatsApp', p.kontak], ['Email', p.email]
    ];
    $('dataSaya').innerHTML = baris.map((r) => '<dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1] || '-') + '</dd>').join('');

    siapkanBukti(d);
    $('viewMasuk').hidden = true;
    $('viewDasbor').hidden = false;
    $('btnKeluar').hidden = false;
    window.scrollTo(0, 0);
  }

  function siapkanBukti(d) {
    const p = d.profil || {}; const x = (d.pengajuan || [])[0] || {};
    const baris = [
      ['No. Registrasi', x.no_reg], ['Jenis pengajuan', x.jenis], ['Tanggal registrasi', x.tanggal_reg],
      ['Status saat dicetak', x.status_proses], ['Nama', p.nama], ['NIK', p.nik_samar],
      ['Tempat, tanggal lahir', (p.tempat_lahir || '-') + ', ' + tglIndo(p.tanggal_lahir)],
      ['Domisili', p.domisili], ['Kontak', p.kontak]
    ];
    $('bukti').innerHTML = '<h1>BUKTI PENDAFTARAN KARTU AK-1</h1>' +
      '<p class="sub">Dinas Koperasi, Usaha Menengah dan Tenaga Kerja Kabupaten Wakatobi</p>' +
      '<table>' + baris.map((r) => '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1] || '-') + '</td></tr>').join('') + '</table>' +
      '<p class="cat">Dicetak pada ' + esc(new Date().toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short' })) +
      '. Dokumen ini bukan kartu AK-1; kartu diambil setelah verifikasi berkas selesai.</p>';
  }

  function keluar() {
    dataTerakhir = null;
    $('viewDasbor').hidden = true; $('viewMasuk').hidden = false; $('btnKeluar').hidden = true;
    $('bukti').innerHTML = ''; $('daftarPengajuan').innerHTML = ''; $('dataSaya').innerHTML = '';
    tampilkanPesan('');
  }

  $('formMasuk').addEventListener('submit', masuk);
  $('btnKeluar').addEventListener('click', keluar);
  $('btnCetak').addEventListener('click', () => window.print());
  $('inNik').addEventListener('input', function () { this.value = this.value.replace(/\D/g, '').slice(0, 16); });
})();
