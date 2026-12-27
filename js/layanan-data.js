// ==============================================================
// Daftar layanan per halaman menu: "portal" = index.html (semua layanan Bidang Ketenagakerjaan),
// "ak1" = ak1.html (menu Layanan AK-1). Halaman dipilih lewat atribut data-halaman pada <body>.
// MENAMBAH LAYANAN BARU = tambah satu baris {...} pada grup yang sesuai, lalu buat halamannya.
// Tidak perlu mengubah index.html maupun js/beranda.js.
//
// Isi satu layanan:
//   id      nama pendek unik
//   judul   teks utama                      ket    keterangan singkat
//   href    tujuan (halaman di situs ini atau tautan luar)
//   ikon    nama ikon: tulis | ulang | pengguna | grafik | panduan | whatsapp | kerja | cari | dokumen | gedung
//   warna   (hanya untuk grup gaya 'utama') biru | teal | ungu
//   baru    true  -> lencana "Baru"            segera  true -> tidak bisa diklik, lencana "Segera hadir"
//   luar    true  -> dibuka di tab baru (untuk tautan ke situs lain / WhatsApp)
//   sembunyi true -> sementara tidak ditampilkan
//
// gaya grup: 'utama' = ubin besar berwarna (layanan utama), 'ubin' = ubin putih.
// ==============================================================
window.LAYANAN = {
  // ===== index.html: pintu utama Bidang Ketenagakerjaan =====
  portal: {
    judul: 'Layanan Bidang Ketenagakerjaan',
    sub: 'Pilih layanan yang Anda perlukan.',
    grup: [
      { id: 'bidang', gaya: 'utama', item: [
        { id: 'ak1', judul: 'Kartu Kuning (AK-1)', ket: 'Daftar baru, perpanjang, cek status, panduan & statistik',
          href: 'ak1.html', ikon: 'dokumen', warna: 'biru' },
        { id: 'cekstatus', judul: 'Cek Status & Kartu AK-1', ket: 'Pantau pengajuan dan unduh Kartu AK-1 Digital',
          href: 'portal.html', ikon: 'cari', warna: 'teal' },
        { id: 'pelatihan', judul: 'Pendaftaran Pelatihan', ket: 'Daftar pelatihan kerja yang dibuka Dinas',
          href: 'https://eatech2728-sys.github.io/Pelatihan/', ikon: 'kerja', warna: 'ungu' },
        { id: 'bpjs', judul: 'BPJS Ketenagakerjaan', ket: 'Informasi dan layanan kepesertaan',
          href: '#', ikon: 'gedung', warna: 'teal', segera: true, sembunyi: true }
        // Layanan bidang lain: salin satu baris di atas, ganti id, judul, ket, href, ikon, warna.
      ] },
      { id: 'bantuan', judul: 'Bantuan', gaya: 'ubin', item: [
        { id: 'admin', judul: 'Hubungi Admin', ket: 'Ada pertanyaan tentang layanan? Chat WhatsApp',
          href: 'https://wa.me/6282197462749?text=Halo%20Admin%2C%20saya%20ingin%20bertanya%20tentang%20layanan%20Bidang%20Ketenagakerjaan',
          ikon: 'whatsapp', luar: true },
        { id: 'pengaduan', judul: 'Kritik, Saran & Pengaduan', ket: 'Sampaikan masukan atau keluhan layanan, bisa tanpa nama',
          href: 'pengaduan.html', ikon: 'pesan', baru: true }
      ] }
    ]
  },
  // ===== ak1.html: menu Layanan AK-1 =====
  ak1: {
    judul: 'Menu Layanan AK-1',
    sub: 'Pilih layanan yang Anda perlukan.',
    grup: [
      { id: 'ak1', gaya: 'utama', item: [
        { id: 'daftar', judul: 'Daftar Baru AK-1', ket: 'Belum pernah punya kartu AK-1? Mulai di sini',
          href: 'daftar.html#daftar', ikon: 'tulis', warna: 'biru' },
        { id: 'perpanjang', judul: 'Perpanjang AK-1', ket: 'Kartu hilang, rusak, atau habis masa berlaku (2 tahun)',
          href: 'daftar.html#perpanjang', ikon: 'ulang', warna: 'teal' }
      ] },
      { id: 'lain', judul: 'Layanan lainnya', gaya: 'ubin', item: [
        { id: 'portal', judul: 'Portal & Cek Status', ket: 'Cek status cepat, atau masuk untuk ubah data & unduh bukti',
          href: 'portal.html', ikon: 'pengguna' },
        { id: 'statistik', judul: 'AK-1 Dalam Angka', ket: 'Jumlah pelamar per tahun, bulan, kecamatan',
          href: 'statistik.html', ikon: 'grafik' },
        { id: 'panduan', judul: 'Panduan & Syarat', ket: 'Alur bergambar & dokumen yang disiapkan',
          href: 'panduan.html', ikon: 'panduan' },
        { id: 'admin', judul: 'Hubungi Admin', ket: 'Ada kendala atau pertanyaan? Chat WhatsApp',
          href: 'https://wa.me/6282197462749?text=Halo%20Admin%2C%20saya%20ingin%20bertanya%20sebelum%20mengisi%20formulir%20AK.1',
          ikon: 'whatsapp', luar: true },
        { id: 'pengaduan', judul: 'Kritik, Saran & Pengaduan', ket: 'Sampaikan masukan atau keluhan layanan, bisa tanpa nama',
          href: 'pengaduan.html', ikon: 'pesan', baru: true }
        // Contoh layanan mendatang (hapus // untuk mengaktifkan):
        // { id: 'lowongan', judul: 'Lowongan Kerja', ket: 'Info lowongan di Kabupaten Wakatobi', href: 'lowongan.html', ikon: 'kerja', baru: true },
        // { id: 'pelatihan', judul: 'Pelatihan Kerja', ket: 'Jadwal dan pendaftaran pelatihan', href: '#', ikon: 'dokumen', segera: true },
      ] }
    ]
  }
};
