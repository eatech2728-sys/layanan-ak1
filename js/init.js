// ==============================================================
// Inisialisasi halaman
// Bootstrap saat DOMContentLoaded: tahun footer, input NIK, cek hari/jam, survei tertunda, draf, listener
// ==============================================================

  window.addEventListener("DOMContentLoaded", async function() {
    const yearEl = document.getElementById('footerYear');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    const nikInput = document.getElementById('nik');
    if (nikInput) {
      nikInput.setAttribute('inputmode', 'numeric');
      nikInput.setAttribute('maxlength', '16');
      nikInput.addEventListener('input', () => {
        nikInput.value = nikInput.value.replace(/[^0-9]/g, '').slice(0, 16);
        sembunyikanStatusNik();
        if (nikInput.value.length === 16) {
          cekNikRealtime(nikInput.value, 'baru');
        }
        cekSilangNikTanggalLahir();
      });
      nikInput.addEventListener('blur', () => cekNikRealtime(nikInput.value, 'baru'));
    }
    const pNikInput = document.getElementById('p_nik');
    if (pNikInput) {
      pNikInput.setAttribute('inputmode', 'numeric');
      pNikInput.setAttribute('maxlength', '16');
      pNikInput.addEventListener('input', () => {
        pNikInput.value = pNikInput.value.replace(/[^0-9]/g, '').slice(0, 16);
        sembunyikanStatusNikPerpanjangan();
        if (pNikInput.value.length === 16) {
          cekNikRealtime(pNikInput.value, 'perpanjangan');
        }
      });
      pNikInput.addEventListener('blur', () => cekNikRealtime(pNikInput.value, 'perpanjangan'));
    }
    const tglLahirInput = document.getElementById('tanggal_lahir');
    if (tglLahirInput) tglLahirInput.addEventListener('change', cekSilangNikTanggalLahir);
    const jkInput = document.getElementById('jenis_kelamin');
    if (jkInput) jkInput.addEventListener('change', cekSilangNikTanggalLahir);

    ['kontak', 'p_kontak'].forEach(id => {
      const kontakInput = document.getElementById(id);
      if (kontakInput) {
        kontakInput.addEventListener('input', () => {
          kontakInput.value = kontakInput.value.replace(/[^0-9+\-\s]/g, '');
        });
      }
    });

    await checkWorkday();
    pulihkanSurveiTertunda();   // survei yang tertunda dibuka kembali (menu layanan kini ada di index.html)
    setInterval(checkWorkday, 30000);
    setupFileDropExtras();
    setupFileDragAndDrop();
    restoreDraft();
    restoreDraftPerpanjangan();
    setupAutosaveListeners();
    setupAutosaveListenersPerpanjangan();
    setupOfflineListener();
    setupModalA11y();
  });
