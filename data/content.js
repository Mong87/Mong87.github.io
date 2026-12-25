/* data/content.js: satu-satunya file yang perlu disunting untuk memperbarui isi portofolio.
   Disinkronkan dengan profil & repositori GitHub @Mong87 serta lagu Spotify pilihan. */
const CFG = {
  nama: 'Raymond Tompeter Werang',
  handle: 'Mong87',
  email: 'raymondtompeter99@gmail.com',
  github: 'Mong87',
  instagram: 'https://www.instagram.com/raymondtompeterwerang/',
  x: 'https://x.com/mong87_',
  threads: 'https://www.threads.com/@raymondtompeterwerang',
  cvUrl: '#cv',

  lead: 'Bikin web pakai PHP, MySQL, JavaScript, sama Python. Biasanya mulai dari ngerancang tabelnya dulu sebelum mulai ngoding.',
  about: 'Raymond (@Mong87), mahasiswa IT. Sehari-hari ngoprek web, database relasional, sama skrip Python buat hal-hal kecil yang bikin kerjaan lebih cepat. Sebagian besar proyek di sini awalnya tugas kuliah—kayak JOMOKCINEMA sama rancangan database—terus diterusin sendiri biar beneran kepakai.',
  aboutTodo: '',

  /* Lagu latar dari Spotify — MP3 lokal + cadangan HTTPS + pemutar resmi Spotify */
  music: [
    {
      title: 'Star',
      artist: 'Gakuen',
      src: 'assets/audio/star.mp3',
      fallback: 'https://p.scdn.co/mp3-preview/84eb64bbed41bf76117acc1b5e1edb6fcd865954',
      cover: 'assets/img/star-cover.jpg',
      spotify: 'https://open.spotify.com/track/1lUIe2kxs1GzJFJj5t0Mp8?si=0e2d0c9fe5214875',
      spotifyEmbed: 'https://open.spotify.com/embed/track/1lUIe2kxs1GzJFJj5t0Mp8?utm_source=generator&theme=0'
    }
  ],

  projects: [
    {
      t: 'JOMOKCINEMA',
      type: 'kuliah',
      stack: ['PHP', 'MySQL', 'JavaScript', 'CSS', 'HTML', 'Firebase'],
      d: 'Web pemesanan tiket bioskop pakai PHP + MySQL (XAMPP/Laragon) plus versi cloud. Ada panel admin & client, pilih kursi dengan hold 15 menit, pembayaran QRIS/VA/tunai, peta cabang, dan skema 3NF db_jomokcinema.',
      links: [
        ['Demo langsung', 'https://jomokcinema-821070928982.asia-south1.run.app'],
        ['Kode GitHub', 'https://github.com/Mong87/jomokcinema']
      ],
      s: [
        ['Data awal (UNF)',
         'pemesanan(id_pemesanan*, nama_pelanggan, email, judul_film, genre, nama_cabang, nama_studio, tanggal, jam_mulai, harga, kode_tiket, nama_metode, jumlah)',
         'Masih satu tabel gabungan: data film, cabang, studio, jadwal, pelanggan, dan pembayaran berulang di tiap transaksi.'],
        ['2NF',
         'film(id_film*, judul, genre, durasi_menit, rating_usia); cabang(id_cabang*, nama_cabang, kota); studio(id_studio*, id_cabang>cabang:berada di, nama_studio, tipe); jadwal_tayang(id_jadwal*, id_film>film:menayangkan, id_studio>studio:dipakai, tanggal, jam_mulai, harga); pemesanan(id_pemesanan*, id_jadwal>jadwal_tayang:dipesan, nama_pelanggan, email, nama_metode, jumlah, status)',
         'Data master film, cabang, studio, dan jadwal tayang dipecah supaya nggak ada ketergantungan parsial (2NF).'],
        ['3NF: db_jomokcinema',
         'film(id_film*, judul, genre, durasi_menit, rating_usia); cabang(id_cabang*, nama_cabang, kota); studio(id_studio*, id_cabang>cabang:berada di, nama_studio, tipe); jadwal_tayang(id_jadwal*, id_film>film:menayangkan, id_studio>studio:dipakai, tanggal, jam_mulai, harga); pelanggan(id_pelanggan*, nama, email, no_hp); pemesanan(id_pemesanan*, id_pelanggan>pelanggan:membuat, tanggal_pesan, status, kode_bayar); tiket(id_tiket*, id_pemesanan>pemesanan:mencetak, id_jadwal>jadwal_tayang:untuk, kode_tiket); pembayaran(id_pembayaran*, id_pemesanan>pemesanan:melunasi, tanggal_bayar, jumlah, kode_referensi)',
         'Struktur 3NF inti dari database/jomokcinema.sql: pelanggan, pemesanan, tiket kursi, dan pembayaran terpisah rapi.']
      ]
    },
    {
      t: 'Habit Tracker',
      type: 'pribadi',
      stack: ['JavaScript', 'CSS', 'HTML'],
      d: 'Web pelacak kebiasaan harian tanpa framework dan tanpa login. Ada 6 tema, check-in harian, target bertahap, sama heatmap 12 minggu yang kesimpan lokal di browser.',
      links: [
        ['Demo langsung', 'https://mong87.github.io/habit-tracker/'],
        ['Kode GitHub', 'https://github.com/Mong87/habit-tracker']
      ]
    },
    {
      t: 'Inventory bahan baku obat',
      type: 'kuliah',
      stack: ['MySQL', 'ERD', 'LRS', 'Normalisasi'],
      d: 'Rancangan database gudang obat dari enam alur: pemesanan ke supplier, penerimaan, penyimpanan, permintaan produksi, pengeluaran stok, sampai laporan.',
      links: [
        ['Profil GitHub', 'https://github.com/Mong87']
      ],
      s: [
        ['ERD & LRS',
         'supplier(id_supplier*, nama, kontak); bahan(id_bahan*, nama, satuan, stok); pemesanan(id_pesan*, id_supplier>supplier:memasok, tanggal); penerimaan(id_terima*, id_pesan>pemesanan:diterima, id_bahan>bahan:masuk, jumlah, tanggal); permintaan(id_minta*, id_bahan>bahan:diminta, jumlah, tanggal); pengeluaran(id_keluar*, id_minta>permintaan:dikeluarkan, tanggal)',
         'Alur barang dari pemesanan ke supplier, penerimaan, permintaan produksi, sampai pengeluaran stok dicatat di tabel terpisah.']
      ]
    },
    {
      t: 'Mong87 Profile Telemetry',
      type: 'pribadi',
      stack: ['Python', 'GitHub Actions', 'WakaTime', 'SVG'],
      d: 'Skrip Python di GitHub Actions yang narik data commit GitHub sama WakaTime tiap jam, terus bikin kartu SVG otomatis buat README profil.',
      links: [
        ['Profil GitHub', 'https://github.com/Mong87'],
        ['Kode GitHub', 'https://github.com/Mong87/Mong87']
      ]
    },
    {
      t: 'Pengelola nilai mahasiswa',
      type: 'kuliah',
      stack: ['Python', 'Pandas', 'JSON'],
      d: 'Program CLI Python buat mata kuliah Dasar Pemrograman. Hitung nilai akhir otomatis (30% Tugas, 30% UTS, 40% UAS), grade A–E, status lulus, dan simpan ke JSON.',
      links: [
        ['Kode GitHub', 'https://github.com/Mong87/basic-programming-projects']
      ]
    },
    {
      t: 'Database slip gaji',
      type: 'kuliah',
      stack: ['MySQL', 'phpMyAdmin', 'Normalisasi'],
      d: 'Normalisasi dokumen slip gaji dari satu tabel mentah (UNF) jadi 4 tabel relasional (3NF) siap import ke MySQL / phpMyAdmin.',
      links: [
        ['Profil GitHub', 'https://github.com/Mong87']
      ],
      s: [
        ['Data awal (UNF)',
         'slip(id_slip*, nama_karyawan, jabatan, gaji_pokok, periode, nama_komponen, jenis, nominal)',
         'Masih satu tabel: tiap baris tunjangan atau potongan ngulang nama karyawan, jabatan, sama gaji pokok.'],
        ['3NF: ERD akhir',
         'jabatan(id_jabatan*, nama_jabatan, gaji_pokok); karyawan(id_karyawan*, nama, id_jabatan>jabatan:menjabat); slip_gaji(id_slip*, id_karyawan>karyawan:menerima, periode, total); detail_slip(id_detail*, id_slip>slip_gaji:memuat, komponen, jenis, nominal)',
         'Data jabatan dan karyawan dipisah, sementara rincian tunjangan & potongan masuk ke tabel detail_slip.']
      ]
    }
  ],

  skills: {
    'Basis data': ['MySQL', 'ERD', 'LRS', 'Normalisasi', 'phpMyAdmin'],
    'Web': ['PHP', 'JavaScript', 'HTML', 'CSS', 'Firebase'],
    'Lainnya': ['Python', 'Pandas', 'GitHub Actions', 'WakaTime', 'SVG']
  },

  cv: [
    {
      w: '2025 — sekarang',
      t: 'Mahasiswa IT (@Mong87)',
      d: 'Ngoding web, skrip Python, dan merancang struktur database relasional di GitHub.'
    },
    {
      w: 'Desember 2026',
      t: 'JOMOKCINEMA',
      d: 'Bikin database 3NF db_jomokcinema (13 tabel & view) sama web pemesanan tiket bioskop PHP/MySQL dan edisi cloud.'
    },
    {
      w: 'Juni — Desember 2026',
      t: 'Habit Tracker & Profile Telemetry',
      d: 'Bikin web pelacak kebiasaan lokal dengan Vanilla JS di GitHub Pages plus otomasi statistik GitHub & WakaTime pakai Python.'
    },
    {
      w: 'April 2026',
      t: 'Dasar Pemrograman & Sistem Basis Data',
      d: 'Bikin aplikasi CLI nilai mahasiswa dengan Python/Pandas serta perancangan normalisasi, ERD, dan LRS untuk inventori dan slip gaji.'
    }
  ],

  /* Tambah {t, o, d, img} kalau nanti mau menampilkan daftar sertifikat */
  certs: []
};
