# Struktur situs Layanan Ketenagakerjaan (AK-1) — Dinas Koperasi, UKM dan Tenaga Kerja Kab. Wakatobi

Situs statis (GitHub Pages) + PWA. Backend: Google Apps Script (alamat di `js/api.js`).

## Halaman
| File | Fungsi |
|---|---|
| index.html | Beranda Bidang Ketenagakerjaan (halaman pertama saat aplikasi dibuka) |
| ak1.html | Menu Layanan AK-1 |
| daftar.html | Formulir pendaftaran / perpanjangan AK-1 (wizard) |
| portal.html | Portal pemohon: Cek Status Cepat, perbaikan data, unduh Kartu AK-1 Digital |
| verifikasi.html | Halaman tujuan QR kartu (cek keaslian kartu) |
| pengaduan.html | Kritik, Saran & Pengaduan + cek tanggapan lewat nomor tiket |
| statistik.html | Statistik publik |
| panduan.html | Panduan & syarat |

## Folder
- `css/` gaya tampilan; `js/` kode program; `js/vendor/` pustaka pihak ketiga (qrcode, html2canvas) beserta lisensinya — jangan dihapus.
- `img/` ilustrasi HUT Wakatobi & acara (dipilih otomatis oleh `js/acara-data.js`); `icons/` ikon PWA & favicon.
- `logo-wakatobi.png`, `background1.jpg`, `sampul_dinkop.jpg` dipakai CSS/halaman di folder utama; `og-image.jpg` adalah gambar pratinjau saat tautan dibagikan (WhatsApp dll).
- `sw.js` service worker, `manifest.webmanifest`, `.well-known/assetlinks.json` (verifikasi aplikasi Android — jangan dihapus).

## Mau mengubah apa → buka file mana
| Keperluan | File |
|---|---|
| Alamat Apps Script | js/api.js |
| Warna, font, latar | css/base.css |
| Mode gelap | css/gelap.css |
| Jam/hari layanan | js/jam-layanan.js |
| Kirim form & validasi | js/kirim-form.js, js/validasi.js |
| Cek NIK | js/nik.js |
| Survei kepuasan | js/survei.js |
| Kartu AK-1 Digital | js/kartu-gambar.js, css/kartu.css, js/portal.js |
| Daftar menu Layanan | js/layanan-data.js |
| Acara/hari besar di beranda | js/acara-data.js |
| Efek suara | js/suara.js |
| Kritik, Saran & Pengaduan | js/pengaduan.js, css/pengaduan.css (server: 32_Pengaduan.gs) |
| Font | css/fonts.css + folder fonts/ (disimpan di situs sendiri) |

## Aturan penting
1. Urutan `<link css>` dan `<script js>` di tiap HTML jangan diubah (sebagian file memakai fungsi file sebelumnya).
2. Menambah file css/js/gambar yang dipakai halaman: daftarkan di `ASSETS_TO_CACHE` pada `sw.js`, lalu naikkan angka `CACHE_NAME`.
3. Setiap mengubah isi web, naikkan `CACHE_NAME` dan unggah `sw.js` PALING AKHIR.
4. Gambar di CSS memakai `../` karena CSS ada di folder css/.
