// Navigasi masuk dari halaman lain ke index.html:
//   #menu       -> langsung ke Menu Layanan
//   #daftar     -> langsung ke formulir Daftar Baru
//   #perpanjang -> langsung ke formulir Perpanjang
// Animasi pembuka (intro) dilewati untuk tautan ini (lihat skrip kecil di <head> index.html);
// intro hanya tampil saat halaman dibuka pertama kali atau dimuat ulang. Dimuat PALING AKHIR di index.html.
(function () {
  'use strict';
  var h = location.hash;
  if (!/^#(menu|daftar|perpanjang)$/.test(h) && !window.__tanpaIntro) return;

  function lewatiIntro() {
    var s = document.getElementById('iaSkip');
    if (s) { try { s.click(); } catch (e) { console.error(e); } }
  }
  function menuTerbuka() {
    var o = document.getElementById('entryOverlay');
    if (!o) return false;
    var cs = getComputedStyle(o);
    if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.1) return false;
    var r = o.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }
  function aksi() {
    try {
      if (h === '#perpanjang' && typeof entryMulaiPerpanjang === 'function') entryMulaiPerpanjang();
      else if (h === '#daftar' && typeof entryMulaiDaftar === 'function') entryMulaiDaftar();
      else if (h === '#menu' && !menuTerbuka() && typeof showEntryPopup === 'function') showEntryPopup();
    } catch (e) { console.error(e); }
  }
  function mulai() {
    if (window.__tanpaIntro) lewatiIntro();
    aksi();
    // intro/skrip lain bisa membuka menu sesudahnya: pastikan tujuan tetap tercapai
    setTimeout(function () { if (h === '#menu' ? !menuTerbuka() : menuTerbuka()) aksi(); }, 700);
    if (h !== '#menu') setTimeout(function () { if (menuTerbuka()) aksi(); }, 1600);
    // hapus hash agar muat ulang (refresh) menampilkan animasi pembuka lagi
    setTimeout(function () { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }, 2600);
  }
  if (document.readyState === 'complete') setTimeout(mulai, 0);
  else window.addEventListener('load', function () { setTimeout(mulai, 0); });
})();
