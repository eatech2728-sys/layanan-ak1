/* Halaman verifikasi QR kartu AK-1: ?k=<kode> -> memanggil Web App (?verifKartu=) dan menampilkan hasil. */
(function () {
  'use strict';
  // Alamat Web App HARUS sama dengan js/api.js
  var WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbyXmh0laoRlJx1GkeyWUGp6HF4pQTqIggUzSQ6u-ye2WletvIsFLQFLukH_5VBBiR0C/exec';
  var isi = document.getElementById('vfIsi');
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var IKON = {
    ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    warn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5l9.5 16.5h-19z"/><path d="M12 10v5M12 17.6v.2"/></svg>',
    bad: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'
  };

  function baris(l, v) { return '<dt>' + esc(l) + '</dt><dd>' + v + '</dd>'; }

  function tampil(kelas, judul, sub, peringatan, data, aksi) {
    isi.innerHTML = '<div class="vf-' + kelas + '"><div class="vf-ikon">' + IKON[kelas] + '</div>' +
      '<h1 class="vf-judul">' + judul + '</h1><p class="vf-sub">' + sub + '</p>' +
      (peringatan ? '<div class="vf-peringatan" role="alert">' + peringatan + '</div>' : '') +
      (data ? '<dl class="vf-data">' + data + '</dl>' : '') +
      (aksi ? '<div class="vf-aksi">' + aksi + '</div>' : '') + '</div>';
  }

  var HUBUNGI = '<a class="pt-btn vf-sekunder" href="https://wa.me/?text=' + encodeURIComponent('Halo Dinas Koperasi, UKM dan Tenaga Kerja Wakatobi, saya ingin memastikan keaslian sebuah kartu AK-1.') + '" target="_blank" rel="noopener">Hubungi Dinas</a>';

  function gagalJaringan() {
    tampil('warn', 'Belum bisa memeriksa', 'Pemeriksaan tidak berhasil saat ini.', 'Periksa sinyal internet lalu muat ulang halaman ini. Jika tetap gagal, hubungi Dinas.', '', '<button class="pt-btn" type="button" onclick="location.reload()">Muat ulang</button>');
  }

  var kode = '';
  try { kode = (new URLSearchParams(location.search).get('k') || '').trim(); } catch (e) {}
  if (!kode) {
    tampil('bad', 'Kode tidak ditemukan', 'Alamat ini tidak memuat kode kartu.', 'Pindai ulang kode QR di sisi belakang kartu AK-1.', '', '');
    return;
  }

  var kontrol = new AbortController();
  var timer = setTimeout(function () { kontrol.abort(); }, 25000);
  fetch(WEB_APP_URL + '?verifKartu=' + encodeURIComponent(kode), { signal: kontrol.signal })
    .then(function (r) { return r.json(); })
    .then(function (d) {
      clearTimeout(timer);
      if (d.status !== 'success') throw new Error('x');
      var data = d.hasil === 'tidak_ditemukan' ? '' :
        baris('Nomor', '<span class="pt-reg">' + esc(d.no_reg) + '</span>') + baris('Nama', esc(d.nama_samar)) +
        baris('Diterbitkan', esc(d.terbit || '-')) +
        baris('Berlaku s/d', esc(d.berlaku_hingga || '-')) +
        (d.penandatangan ? baris('Penandatangan', esc(d.penandatangan)) : '');
      if (d.hasil === 'asli') {
        var sisa = (typeof d.sisa_hari === 'number' && d.sisa_hari > 0) ? ('Masa berlaku tersisa ± ' + (d.sisa_hari > 60 ? Math.round(d.sisa_hari / 30) + ' bulan' : d.sisa_hari + ' hari') + '.') : '';
        tampil('ok', 'KARTU ASLI &amp; BERLAKU', 'Data kartu ini cocok dengan catatan resmi Dinas. ' + sisa, '', data, '');
      } else if (d.hasil === 'kedaluwarsa') {
        tampil('warn', 'MASA BERLAKU TELAH BERAKHIR', 'Kartu ini asli, tetapi sudah tidak berlaku.',
          '<b>Perhatian:</b> kartu kedaluwarsa pada ' + esc(d.berlaku_hingga) + '. Pemegang kartu wajib memperpanjang AK-1 sebelum kartu ini dapat dipakai sebagai syarat melamar kerja.',
          data, '<a class="pt-btn" href="daftar.html#perpanjang">Perpanjang di Layanan AK-1</a>');
      } else if (d.hasil === 'dicabut') {
        tampil('bad', 'KARTU TIDAK LAGI BERLAKU', 'Kartu ini sudah dicabut oleh Dinas.',
          '<b>Waspada:</b> jangan menerima kartu ini sebagai bukti. Hubungi Dinas untuk penjelasan.', data, HUBUNGI);
      } else {
        tampil('bad', 'KARTU TIDAK DITEMUKAN', 'Kode ini tidak cocok dengan data resmi Dinas.',
          '<b>Waspada:</b> kartu ini mungkin palsu, diubah, atau kodenya salah. Jangan diterima sebagai bukti sebelum dicek ke Dinas. Coba pindai ulang kodenya.', '', HUBUNGI);
      }
    })
    .catch(function () { clearTimeout(timer); gagalJaringan(); });
})();
