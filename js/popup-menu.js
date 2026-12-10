// ==============================================================
// Popup menu (Menu Layanan AK-1)
// Kunci scroll, menu awal, pintasan ke halaman Panduan & Portal
// ==============================================================

  /** Satu sumber kebenaran untuk kunci-scroll halaman: overflow hanya dikunci
    jika day-gate, entry-popup, ATAU survei SKM benar-benar sedang tampil di layar. */
  function updateScrollLock() {
    const gate = document.getElementById('dayGate');
    const entry = document.getElementById('entryOverlay');
    const skm = document.getElementById('skmModal');
    const adaOverlayTampil =
      (gate && gate.classList.contains('show')) ||
      (entry && entry.classList.contains('show')) ||
      (skm && skm.classList.contains('show'));
    document.documentElement.style.overflow = adaOverlayTampil ? 'hidden' : '';
  }

  function showEntryPopup() {
    const overlay = document.getElementById('entryOverlay');
    if (!overlay) return;
    perbaruiLabelModeDiPopup();
    overlay.classList.add('show');
    updateScrollLock();
  }

  function hideEntryPopup() {
    const overlay = document.getElementById('entryOverlay');
    if (!overlay) return;
    overlay.classList.remove('show');
    updateScrollLock();
  }

  function perbaruiLabelModeDiPopup() {
    // Menu adalah halaman utama: tombol kembali ke formulir hanya ada bila pengunjung sudah memilih layanan
    const kembali = document.getElementById('entryKembali');
    if (kembali) kembali.hidden = !sudahPernahPilihMode;
    const wrap = document.getElementById('entryCurrentMode');
    const text = document.getElementById('entryCurrentModeText');
    if (!wrap || !text) return;
    if (sudahPernahPilihMode) {
      text.textContent = currentMode === 'perpanjangan' ? 'Perpanjang AK-1' : 'Daftar Baru AK-1';
      wrap.classList.add('show');
    } else {
      wrap.classList.remove('show');
    }
  }

  let sudahPernahPilihMode = false;

  function entryMulaiDaftar() {
    sudahPernahPilihMode = true;
    pilihModeBaru();
    hideEntryPopup();
    const target = document.getElementById('sec-reg');
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function entryMulaiPerpanjang() {
    sudahPernahPilihMode = true;
    pilihModePerpanjangan();
    hideEntryPopup();
    const target = document.getElementById('sec-p-data');
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // Panduan alur dan syarat kini punya halaman sendiri (panduan.html); cek status ada di Portal Pemohon (portal.html).
  function entryLihatPanduan() {
    location.href = 'panduan.html#' + (currentMode === 'perpanjangan' ? 'perpanjang' : 'baru');
  }

  function entryCekStatus() {
    location.href = 'portal.html';
  }

  /**
   * Dipanggil sekali saat halaman dibuka lewat tautan QR "Cek Status" dari dokumen cetak AK-1
   * (?cekStatus=<no registrasi>). Pemohon dialihkan ke Portal Pemohon, yang langsung menjalankan
   * pencarian untuk nomor tersebut.
   */
  function bukaCekStatusDariQr_(nilaiDariQr) {
    location.replace('portal.html?cekStatus=' + encodeURIComponent(nilaiDariQr));
  }

  // ---- Fungsi lama (jendela Panduan Alur / Cek Status & Syarat sudah diganti halaman sendiri) ----
  // Dipertahankan sebagai penyangga supaya pemanggil lama di berkas lain tidak menimbulkan galat.
  function openFlowModal() { entryLihatPanduan(); }
  function closeFlowModal() {}
  function gantiTabFlow() {}
  function openStatusSyaratModal(paneId) {
    location.href = paneId === 'paneCekStatus' ? 'portal.html' : 'panduan.html';
  }
  function closeStatusSyaratModal() {}
  function gantiTabStatusSyarat() {}
