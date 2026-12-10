// ==============================================================
// Mode formulir dari alamat (daftar.html)
//   daftar.html#daftar      -> Formulir Daftar Baru (juga bila tanpa tanda #)
//   daftar.html#perpanjang  -> Formulir Perpanjangan
// Menu Layanan sekarang ada di halaman sendiri (index.html), jadi di sini hanya memilih mode.
// Dimuat PALING AKHIR di daftar.html.
// ==============================================================
(function () {
  'use strict';
  function terapkan() {
    var h = location.hash;
    try {
      if (h === '#perpanjang' && typeof pilihModePerpanjangan === 'function') {
        pilihModePerpanjangan();
        var p = document.getElementById('sec-p-data'); if (p) p.scrollIntoView({ block: 'start' });
      } else if ((h === '#daftar' || h === '#baru') && typeof pilihModeBaru === 'function') {
        pilihModeBaru();
      }
    } catch (e) { console.error(e); }
  }
  // init.js memulihkan draf saat DOMContentLoaded (async); terapkan sesudahnya agar pilihan dari alamat yang menang
  if (document.readyState === 'complete') setTimeout(terapkan, 0);
  else window.addEventListener('load', function () { setTimeout(terapkan, 0); });
})();
