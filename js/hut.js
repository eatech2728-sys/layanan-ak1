// hut.js — banner HUT Kabupaten Wakatobi + hitung mundur. Muncul HANYA pada rentang tanggal di CONFIG (waktu WITA),
// lalu hilang sendiri. Pratinjau di luar rentang: tambahkan ?hut=2026-12-15 pada alamat halaman.
// Tahun depan cukup ubah CONFIG (atau hapus tag <script> dan <link> hut dari halaman).
(function () {
  'use strict';
  const CONFIG = { mulai: '2026-12-09', selesai: '2026-12-31', hari: '2026-12-18', ke: 23, logo: 'img/hut-wakatobi-23.svg' };

  function tanggalWita() {
    const q = /[?&]hut=(\d{4}-\d{2}-\d{2})/.exec(location.search);
    if (q) return q[1];
    const w = new Date(Date.now() + 8 * 3600 * 1000);                    // WITA = UTC+8, tidak bergantung zona waktu perangkat
    return w.getUTCFullYear() + '-' + String(w.getUTCMonth() + 1).padStart(2, '0') + '-' + String(w.getUTCDate()).padStart(2, '0');
  }
  const hariKe = (iso) => Math.round(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) / 864e5);

  function pasang() {
    const kini = tanggalWita();
    if (kini < CONFIG.mulai || kini > CONFIG.selesai) return;
    try { if (sessionStorage.getItem('hut_tutup_' + CONFIG.hari) === '1') return; } catch (e) { /* abaikan */ }

    const sisa = hariKe(CONFIG.hari) - hariKe(kini);
    let angka, satuan, sub;
    if (sisa > 1) { angka = sisa; satuan = 'hari lagi'; sub = 'Menuju 18 Desember — mari rayakan bersama.'; }
    else if (sisa === 1) { angka = 'Besok'; satuan = 'puncak HUT'; sub = 'Besok, 18 Desember, puncak peringatan HUT Kabupaten Wakatobi.'; }
    else if (sisa === 0) { angka = 'Hari ini'; satuan = '18 Desember'; sub = 'Selamat merayakan hari jadi Kabupaten Wakatobi!'; }
    else { angka = '🎉'; satuan = 'terima kasih'; sub = 'Terima kasih telah merayakan bersama. Semoga Wakatobi makin maju.'; }

    const el = document.createElement('div');
    el.className = 'hut-banner';
    el.setAttribute('role', 'region');
    el.setAttribute('aria-label', 'Peringatan HUT Kabupaten Wakatobi');
    el.innerHTML =
      '<img class="hut-logo" src="' + CONFIG.logo + '" alt="" width="46" height="46">' +
      '<div class="hut-isi"><p class="hut-judul">Dirgahayu Kabupaten Wakatobi <span>ke-' + CONFIG.ke + '</span></p>' +
      '<p class="hut-sub">' + sub + '<span class="hut-dinas"> · Dinas Koperasi, UKM dan Tenaga Kerja</span></p></div>' +
      '<div class="hut-hitung"><b>' + angka + '</b><small>' + satuan + '</small></div>' +
      '<button class="hut-tutup" type="button" aria-label="Tutup banner">×</button>';
    el.querySelector('.hut-tutup').addEventListener('click', function () {
      el.remove();
      try { sessionStorage.setItem('hut_tutup_' + CONFIG.hari, '1'); } catch (e) { /* abaikan */ }
    });
    document.body.insertBefore(el, document.body.firstChild);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', pasang);
  else pasang();
})();
