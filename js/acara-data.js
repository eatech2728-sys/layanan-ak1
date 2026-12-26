// acara-data.js — DAFTAR ACARA & PENGUMUMAN. Hanya file ini yang perlu diedit tiap tahun.
// Tanggal memakai waktu WITA. Format tanggal: 'BB-HH' (berulang tiap tahun) atau 'TTTT-BB-HH' (satu tahun saja).
//
// Isian setiap acara:
//   id        nama pendek unik (dipakai untuk mengingat banner yang ditutup)
//   nama      nama acara, mis. 'HUT Kabupaten Wakatobi'
//   hari      tanggal puncak
//   ke        (opsional) fungsi tahun => nomor peringatan, mis. (t) => t - 2003  → tampil "ke-23"
//   mulai     berapa hari SEBELUM puncak banner mulai tampil
//   selesai   berapa hari SESUDAH puncak banner masih tampil (ucapan terima kasih)
//   logo      gambar di folder img/ ; boleh berupa fungsi (ke) => 'img/....svg'
//   warna     [warna1, warna2, warna3] latar banner
//   latar     (opsional) [cahaya, gelombang] warna latar halaman Menu; bila kosong dipakai warna[2] dan warna[1]
//   hariH     (opsional) kalimat saat hari-H;  sesudah (opsional) kalimat setelah hari-H;  ajakan (opsional) kalimat ajakan
window.ACARA_DATA = {
  // Acara yang TANGGALNYA TETAP tiap tahun.
  tetap: [
    { id: 'buruh', nama: 'Hari Buruh Internasional', hari: '05-01', mulai: 7, selesai: 1, logo: 'img/acara-buruh.svg',
      warna: ['#6E1212', '#B71C1C', '#E4572E'],
      hariH: 'Selamat Hari Buruh! Terima kasih kepada seluruh pekerja Wakatobi.',
      ajakan: 'Belum punya kartu AK-1? Daftar sekarang, gratis.' },
    { id: 'tahunbaru', nama: 'Tahun Baru Masehi', hari: '01-01', mulai: 5, selesai: 1, logo: 'img/acara-tahunbaru.svg',
      warna: ['#1B1456', '#0A2E52', '#0A5FA8'],
      hariH: 'Selamat Tahun Baru! Semoga tahun ini membawa kerja, usaha, dan rezeki yang lebih baik bagi Wakatobi.',
      ajakan: 'Awali tahun baru dengan kartu AK-1: daftar atau perpanjang sekarang.' },
    { id: 'koperasi', nama: 'Hari Koperasi Nasional', hari: '07-12', mulai: 7, selesai: 1, logo: 'img/acara-koperasi.svg',
      warna: ['#08432B', '#0B5D3B', '#12804F'],
      hariH: 'Selamat Hari Koperasi Nasional! Koperasi kuat, ekonomi rakyat berdaulat.' },
    { id: 'umkm', nama: 'Hari UMKM Nasional', hari: '08-12', mulai: 7, selesai: 1, logo: 'img/acara-umkm.svg',
      warna: ['#7A3300', '#A24300', '#D97706'],
      hariH: 'Selamat Hari UMKM Nasional! Dukung usaha kecil Wakatobi.' },
    { id: 'ri', nama: 'HUT Kemerdekaan Republik Indonesia', hari: '08-17', ke: (t) => t - 1945, mulai: 10, selesai: 2,
      logo: 'img/acara-kemerdekaan.svg', warna: ['#7E0A12', '#B71C1C', '#E53935'],
      hariH: 'Dirgahayu Republik Indonesia! Merdeka!' },
    { id: 'pemuda', nama: 'Hari Sumpah Pemuda', hari: '10-28', ke: (t) => t - 1928, mulai: 7, selesai: 1, logo: 'img/acara-pemuda.svg',
      warna: ['#14205A', '#1A2A6C', '#3B4FB8'],
      hariH: 'Selamat Hari Sumpah Pemuda! Pemuda Wakatobi siap bekerja dan berkarya.',
      ajakan: 'Pencari kerja muda, daftarkan AK-1 Anda.' },
    { id: 'pahlawan', nama: 'Hari Pahlawan', hari: '11-10', mulai: 7, selesai: 1, logo: 'img/acara-pahlawan.svg',
      warna: ['#111827', '#1F2937', '#475569'],
      hariH: 'Selamat Hari Pahlawan. Mari meneladani semangat juang para pahlawan.' },
    { id: 'hutwakatobi', nama: 'HUT Kabupaten Wakatobi', hari: '12-18', ke: (t) => t - 2003, mulai: 9, selesai: 13,
      logo: (ke) => 'img/hut-wakatobi-' + ke + '.svg', warna: ['#0A2E52', '#0A5FA8', '#0FA3B1'], latar: ['#F2A93B', '#0A5FA8'],
      hariH: 'Selamat merayakan hari jadi Kabupaten Wakatobi!',
      sesudah: 'Terima kasih telah merayakan bersama. Semoga Wakatobi makin maju.' }
  ],

  // Acara yang TANGGALNYA BERUBAH tiap tahun (Ramadan, Idulfitri, Iduladha, festival daerah).
  // Isi setelah tanggalnya ditetapkan; hapus tanda // di depan contoh lalu sesuaikan. Tahun lewat otomatis tidak tampil.
  tahunan: [
    { id: 'ramadan-2027', nama: 'Bulan Ramadan 1448 H', hari: '2027-02-09', mulai: 3, selesai: 0, logo: 'img/acara-ramadan.svg',
      warna: ['#0A3326', '#0F4C3A', '#17805F'], hariH: 'Marhaban ya Ramadan! Selamat menunaikan ibadah puasa.', ajakan: 'Jam layanan dapat berubah selama Ramadan.' },
    { id: 'idulfitri-2027', nama: 'Idulfitri 1448 H', hari: '2027-03-10', mulai: 5, selesai: 5, logo: 'img/acara-lebaran.svg',
      warna: ['#0A3326', '#0F4C3A', '#17805F'], hariH: 'Selamat Idulfitri. Mohon maaf lahir dan batin.' },
    { id: 'iduladha-2027', nama: 'Iduladha 1448 H', hari: '2027-05-17', mulai: 5, selesai: 3, logo: 'img/acara-iduladha.svg',
      warna: ['#0A3326', '#0F4C3A', '#17805F'], hariH: 'Selamat Iduladha. Semoga berkah dan ikhlas dalam berkurban.' },
    // Festival Fofine & Wakatobi Wave: tanggal ditetapkan Pemda; tambahkan setelah ada kepastian, mis.
    // { id: 'fofine-2027', nama: 'Festival Fofine', hari: '2027-MM-HH', mulai: 7, selesai: 1, logo: 'img/acara-festival.svg', warna: ['#0B3A6B', '#0A5FA8', '#0FA3B1'] }
  ],

  // PENGUMUMAN LAYANAN (kantor tutup, cuti bersama, gangguan sistem, dll). Tampil sebagai strip kuning
  // dengan teks berjalan selama rentang tanggalnya. Boleh lebih dari satu.
  pengumuman: [
    { id: 'libur-tahunbaru-2027', mulai: '2026-12-30', selesai: '2027-01-01', teks: 'Layanan tatap muka libur 1 Januari 2027 (Tahun Baru). Pendaftaran daring tetap dapat diakses.' },
    { id: 'libur-isramiraj-2027', mulai: '2027-01-03', selesai: '2027-01-05', teks: 'Layanan tatap muka libur 5 Januari 2027 (Isra Mikraj). Pendaftaran daring tetap dapat diakses.' },
    { id: 'libur-imlek-2027', mulai: '2027-02-03', selesai: '2027-02-06', teks: 'Layanan tatap muka libur 5–6 Februari 2027 (Tahun Baru Imlek dan cuti bersama). Pendaftaran daring tetap dapat diakses.' },
    { id: 'libur-nyepi-2027', mulai: '2027-03-05', selesai: '2027-03-08', teks: 'Layanan tatap muka libur 8 Maret 2027 (Hari Raya Nyepi). Pendaftaran daring tetap dapat diakses.' },
    { id: 'libur-idulfitri-2027', mulai: '2027-03-05', selesai: '2027-03-15', teks: 'Layanan tatap muka libur Idulfitri 9–15 Maret 2027 (cuti bersama termasuk). Pendaftaran daring tetap dapat diakses.' },
    { id: 'libur-jumat-agung-2027', mulai: '2027-03-23', selesai: '2027-03-26', teks: 'Layanan tatap muka libur 25–26 Maret 2027 (Jumat Agung dan cuti bersama). Pendaftaran daring tetap dapat diakses.' },
    { id: 'libur-buruh-2027', mulai: '2027-04-29', selesai: '2027-05-01', teks: 'Layanan tatap muka libur 1 Mei 2027 (Hari Buruh). Pendaftaran daring tetap dapat diakses.' },
    { id: 'libur-kenaikan-2027', mulai: '2027-05-04', selesai: '2027-05-06', teks: 'Layanan tatap muka libur 6 Mei 2027 (Kenaikan Yesus Kristus). Pendaftaran daring tetap dapat diakses.' },
    { id: 'libur-adha-waisak-2027', mulai: '2027-05-14', selesai: '2027-05-20', teks: 'Layanan tatap muka libur 17–20 Mei 2027 (Iduladha, Waisak, dan cuti bersama). Pendaftaran daring tetap dapat diakses.' },
    { id: 'libur-pancasila-2027', mulai: '2027-05-30', selesai: '2027-06-01', teks: 'Layanan tatap muka libur 1 Juni 2027 (Hari Lahir Pancasila). Pendaftaran daring tetap dapat diakses.' },
    { id: 'libur-muharram-2027', mulai: '2027-06-04', selesai: '2027-06-06', teks: 'Layanan tatap muka libur 6 Juni 2027 (Tahun Baru Islam). Pendaftaran daring tetap dapat diakses.' },
    { id: 'libur-maulid-2027', mulai: '2027-08-13', selesai: '2027-08-15', teks: 'Layanan tatap muka libur 15 Agustus 2027 (Maulid Nabi). Pendaftaran daring tetap dapat diakses.' },
    { id: 'libur-natal-2027', mulai: '2027-12-22', selesai: '2027-12-25', teks: 'Layanan tatap muka libur 24–25 Desember 2027 (Natal dan cuti bersama). Pendaftaran daring tetap dapat diakses.' }
  ]
};
