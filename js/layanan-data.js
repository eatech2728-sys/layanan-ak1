// ==============================================================
// Daftar layanan di Beranda (index.html)
// MENAMBAH LAYANAN BARU = tambah satu baris {...} pada grup yang sesuai, lalu buat halamannya.
// Tidak perlu mengubah index.html maupun js/beranda.js.
//
// Isi satu layanan:
//   id      nama pendek unik
//   judul   teks utama                      ket    keterangan singkat
//   href    tujuan (halaman di situs ini atau tautan luar)
//   ikon    nama ikon: tulis | ulang | pengguna | grafik | panduan | whatsapp | kerja | cari | dokumen | gedung
//   warna   (hanya untuk grup gaya 'utama') biru | teal
//   baru    true  -> lencana "Baru"            segera  true -> tidak bisa diklik, lencana "Segera hadir"
//   luar    true  -> dibuka di tab baru (untuk tautan ke situs lain / WhatsApp)
//   sembunyi true -> sementara tidak ditampilkan
//
// gaya grup: 'utama' = ubin besar berwarna (layanan utama), 'ubin' = ubin putih.
// ==============================================================
window.LAYANAN = {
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
        ikon: 'whatsapp', luar: true }
      // Contoh layanan mendatang (hapus // untuk mengaktifkan):
      // { id: 'lowongan', judul: 'Lowongan Kerja', ket: 'Info lowongan di Kabupaten Wakatobi', href: 'lowongan.html', ikon: 'kerja', baru: true },
      // { id: 'pelatihan', judul: 'Pelatihan Kerja', ket: 'Jadwal dan pendaftaran pelatihan', href: '#', ikon: 'dokumen', segera: true },
    ] }
  ]
};
