// ==============================================================
// Kunci scroll & pintasan menu (halaman formulir, daftar.html)
// Menu Layanan kini halaman sendiri (index.html); di sini hanya tersisa
// kunci-scroll untuk gerbang hari/jam dan survei, serta penyangga fungsi lama.
// ==============================================================

  /** Satu sumber kebenaran untuk kunci-scroll halaman: overflow hanya dikunci
    jika day-gate ATAU survei SKM benar-benar sedang tampil di layar. */
  function updateScrollLock() {
    const gate = document.getElementById('dayGate');
    const skm = document.getElementById('skmModal');
    const adaOverlayTampil =
      (gate && gate.classList.contains('show')) ||
      (skm && skm.classList.contains('show'));
    document.documentElement.style.overflow = adaOverlayTampil ? 'hidden' : '';
  }

  // Penyangga: pemanggil lama tetap aman. Membuka "menu" = kembali ke Beranda.
  function showEntryPopup() { location.href = 'index.html#menu'; }
  function hideEntryPopup() {}
  function perbaruiLabelModeDiPopup() {}
