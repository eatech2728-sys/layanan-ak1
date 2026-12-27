/**
 * =====================================================================
 * sw.js — Service Worker untuk Formulir AK-1 (PWA)
 * =====================================================================
 * Tugasnya HANYA dua:
 *  1. Meng-cache "shell" aplikasi (HTML/CSS/JS/ikon) supaya form bisa
 *     tetap TERBUKA walau koneksi sedang lambat/terputus sesaat, dan
 *     supaya browser mau menampilkan prompt "Pasang Aplikasi".
 *  2. SENGAJA TIDAK PERNAH meng-cache permintaan ke Google Apps Script
 *     (Domain script.google.com / script.googleusercontent.com) —
 *     data seperti nomor registrasi, status hari/jam kerja, cek NIK,
 *     dan pengiriman formulir HARUS SELALU live dari server, tidak
 *     boleh basi karena ke-cache.
 *
 * PENTING SAAT UPDATE FORM DI KEMUDIAN HARI: naikkan angka versi di
 * CACHE_NAME setiap kali Anda mengubah isi ASSETS_TO_CACHE atau file
 * HTML/CSS/JS utamanya, supaya pengguna yang sudah pernah install
 * otomatis dapat versi terbaru (bukan versi lama yang ke-cache).
 *
 * CATATAN STRUKTUR BARU: CSS ada di folder css/ dan JavaScript di
 * folder js/. Kalau Anda menambah file baru di salah satunya, daftarkan
 * juga di ASSETS_TO_CACHE di bawah. Jika SATU saja file di daftar ini
 * tidak ditemukan di server (salah nama/belum diunggah), cache.addAll()
 * gagal seluruhnya dan tidak ada yang ter-cache — pastikan semua file
 * sudah terunggah.
 * =====================================================================
 */

const CACHE_NAME = 'ak1-wakatobi-v49';

// Sesuaikan daftar ini dengan nama file HTML utama Anda yang
// sebenarnya di server (path relatif terhadap lokasi sw.js ini).
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './daftar.html',
  './ak1.html',
  './portal.html',
  './verifikasi.html',
  './statistik.html',
  './panduan.html',
  './manifest.webmanifest',
  './pengaduan.html',
  './css/pengaduan.css',
  './js/pengaduan.js',
  './css/fonts.css',
  './fonts/inter-latin-var.woff2',
  './fonts/space-grotesk-latin-var.woff2',
  './fonts/space-mono-latin-400.woff2',
  './fonts/space-mono-latin-700.woff2',
  './og-image.jpg',
  './logo-wakatobi.png',
  './background1.jpg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-192.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  // --- CSS (formulir: daftar.html, beranda: index.html) ---
  './css/base.css',
  './css/layout.css',
  './css/form.css',
  './css/wizard.css',
  './css/upload.css',
  './css/kolom.css',
  './css/gelap.css',
  './css/sukses.css',
  './css/footer.css',
  './css/feedback.css',
  './css/modal.css',
  './css/fab.css',
  './css/gate.css',
  './css/bukti-panduan.css',
  './css/entry.css',
  './css/status-survei.css',
  './css/suara.css',
  './css/intro.css',
  './css/intro-bidang.css',
  './css/portal.css',
  './css/kartu.css',
  './css/verifikasi.css',
  './css/statistik.css',
  // --- JavaScript (formulir: daftar.html, beranda: index.html) ---
  './js/intro.js',
  './js/intro-bidang.js',
  './js/pwa.js',
  './js/init.js',
  './js/api.js',
  './js/foto.js',
  './js/pendidikan.js',
  './js/payload.js',
  './js/progres.js',
  './js/mode.js',
  './js/kirim-form.js',
  './js/survei.js',
  './js/toast.js',
  './js/jam-layanan.js',
  './js/popup-menu.js',
  './js/validasi.js',
  './js/wizard.js',
  './js/kolom.js',
  './js/berkas-ui.js',
  './js/draft.js',
  './js/ui-umum.js',
  './js/nik.js',
  './js/review.js',
  './js/bukti.js',
  './js/a11y.js',
  './js/suara.js',
  './js/portal.js',
  './js/kartu-gambar.js',
  './js/verifikasi.js',
  './js/statistik.js',
  './js/acara-data.js',
  './js/acara.js',
  './js/layanan-data.js',
  './js/beranda.js',
  './js/mode-url.js',
  './css/acara.css',
  './css/beranda.css',
  './css/daftar.css',
  './css/panduan.css',
  './js/panduan.js',
  './js/spanduk.js',
  './js/vendor/qrcode.min.js',
  './js/vendor/html2canvas.min.js',
  './img/hut-wakatobi-23.svg',
  './img/hut-wakatobi-24.svg',
  './img/hut-wakatobi-25.svg',
  './img/hut-wakatobi-26.svg',
  './img/hut-wakatobi-27.svg',
  './img/hut-wakatobi-28.svg',
  './img/hut-wakatobi-29.svg',
  './img/hut-wakatobi-30.svg',
  './img/acara-buruh.svg',
  './img/acara-tahunbaru.svg',
  './img/acara-iduladha.svg',
  './img/acara-koperasi.svg',
  './img/acara-umkm.svg',
  './img/acara-kemerdekaan.svg',
  './img/acara-pemuda.svg',
  './img/acara-pahlawan.svg',
  './img/acara-ramadan.svg',
  './img/acara-lebaran.svg',
  './img/acara-festival.svg'
];

// Domain backend yang TIDAK BOLEH di-cache sama sekali — selalu network.
const DOMAIN_TANPA_CACHE = ['script.google.com', 'script.googleusercontent.com'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(ASSETS_TO_CACHE))
      .catch((err) => console.warn('Gagal meng-cache sebagian shell PWA:', err))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const url = event.request.url;

  // Jangan pernah ikut campur permintaan ke backend Apps Script —
  // biarkan browser menanganinya langsung (selalu live, tidak di-cache).
  if (DOMAIN_TANPA_CACHE.some((d) => url.indexOf(d) !== -1)) {
    return;
  }

  // Hanya proses permintaan GET; permintaan lain (mis. POST submit
  // form) dibiarkan lewat apa adanya.
  if (event.request.method !== 'GET') return;

  // Strategi: "stale-while-revalidate" — tampilkan versi ter-cache
  // secepatnya (kalau ada) supaya form langsung terbuka, SAMBIL tetap
  // mengambil versi terbaru dari jaringan di latar belakang untuk
  // memperbarui cache bagi kunjungan berikutnya.
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const jaringan = fetch(event.request)
        .then((responseBaru) => {
          if (responseBaru && responseBaru.status === 200) {
            const clone = responseBaru.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return responseBaru;
        })
        .catch(() => cached); // offline & tidak ada di cache -> biarkan gagal wajar

      return cached || jaringan;
    })
  );
});
