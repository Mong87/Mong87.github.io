/* data/content.js: single source of truth for portfolio content.
   Synced with GitHub @Mong87 repositories, real live screenshots, verified Dicoding credentials, and featured track. */
const CFG = {
  nama: 'Raymond Tompeter Werang',
  handle: 'Mong87',
  email: 'raymondtompeter99@gmail.com',
  github: 'Mong87',
  instagram: 'https://www.instagram.com/raymondtompeterwerang/',
  x: 'https://x.com/mong87_',
  threads: 'https://www.threads.com/@raymondtompeterwerang',
  cvUrl: '#cv',

  lead: 'CS student and developer in Indonesia. I build web apps in PHP, MySQL, JavaScript, and Python — usually starting from a clean 3NF schema.',
  aboutHeadline: 'Good software usually starts with tables that make sense.',
  about: 'I am Raymond Tompeter Werang (@Mong87), a Computer Science student based in Indonesia. Most of my projects sit somewhere between relational database design, full-stack web apps, and small Python scripts — from cinema ticketing in PHP/MySQL to a zero-dependency habit tracker and automated GitHub profile stats.',
  aboutTodo: '',

  /* Featured background track — local MP3 preview + HTTPS fallback */
  music: [
    {
      title: 'Star',
      artist: 'Gakuen',
      src: 'assets/audio/star.mp3',
      fallback: 'https://p.scdn.co/mp3-preview/84eb64bbed41bf76117acc1b5e1edb6fcd865954',
      cover: 'assets/img/star-cover.jpg',
      spotify: 'https://open.spotify.com/track/1lUIe2kxs1GzJFJj5t0Mp8?si=0e2d0c9fe5214875'
    }
  ],

  projects: [
    {
      t: 'JOMOKCINEMA',
      tag: 'Full-Stack · 3NF',
      year: '2026',
      type: 'coursework',
      artifact: 'jomokcinema',
      imgHome: 'assets/img/real-jomok-home.jpg',
      imgSeats: 'assets/img/real-jomok-seats.jpg',
      urlLabel: 'jomokcinema-821070928982.asia-south1.run.app',
      stack: ['PHP', 'MySQL', 'JavaScript', 'CSS', 'HTML', 'Firebase'],
      d: 'Cinema ticketing platform built in PHP and MySQL with a cloud version on Google Cloud Run. Supports admin and customer flows, live seat holds, QRIS/VA/cash checkout, and a 3NF db_jomokcinema database.',
      links: [
        ['Live Demo', 'https://jomokcinema-821070928982.asia-south1.run.app'],
        ['GitHub', 'https://github.com/Mong87/jomokcinema']
      ],
      s: [
        ['Unnormalized (UNF)',
         'pemesanan(id_pemesanan*, nama_pelanggan, email, judul_film, genre, nama_cabang, nama_studio, tanggal, jam_mulai, harga, kode_tiket, nama_metode, jumlah)',
         'Single flat booking table: movie, branch, auditorium, schedule, customer, and payment details repeat on every transaction.'],
        ['Second Normal Form (2NF)',
         'film(id_film*, judul, genre, durasi_menit, rating_usia); cabang(id_cabang*, nama_cabang, kota); studio(id_studio*, id_cabang>cabang:located in, nama_studio, tipe); jadwal_tayang(id_jadwal*, id_film>film:screens, id_studio>studio:uses, tanggal, jam_mulai, harga); pemesanan(id_pemesanan*, id_jadwal>jadwal_tayang:books, nama_pelanggan, email, nama_metode, jumlah, status)',
         'Master records for movies, branches, studios, and showtimes are separated to remove partial dependencies.'],
        ['Third Normal Form (3NF): db_jomokcinema',
         'film(id_film*, judul, genre, durasi_menit, rating_usia); cabang(id_cabang*, nama_cabang, kota); studio(id_studio*, id_cabang>cabang:located in, nama_studio, tipe); jadwal_tayang(id_jadwal*, id_film>film:screens, id_studio>studio:uses, tanggal, jam_mulai, harga); pelanggan(id_pelanggan*, nama, email, no_hp); pemesanan(id_pemesanan*, id_pelanggan>pelanggan:places, tanggal_pesan, status, kode_bayar); tiket(id_tiket*, id_pemesanan>pemesanan:issues, id_jadwal>jadwal_tayang:for, kode_tiket); pembayaran(id_pembayaran*, id_pemesanan>pemesanan:settles, tanggal_bayar, jumlah, kode_referensi)',
         'Core 3NF model from database/jomokcinema.sql: customers, bookings, seat tickets, and payments live in dedicated tables.']
      ]
    },
    {
      t: 'Habit Tracker',
      tag: 'Web App',
      year: '2026',
      type: 'personal',
      artifact: 'habit',
      img: 'assets/img/real-habit.jpg',
      urlLabel: 'mong87.github.io/habit-tracker',
      stack: ['JavaScript', 'CSS', 'HTML'],
      d: 'Zero-dependency daily habit tracker that runs locally in the browser with no login. Includes six color themes, daily check-ins, streak tracking, and a 12-week heatmap.',
      links: [
        ['Live Demo', 'https://mong87.github.io/habit-tracker/'],
        ['GitHub', 'https://github.com/Mong87/habit-tracker']
      ]
    },
    {
      t: 'Mong87 Profile Telemetry',
      tag: 'Automation',
      year: '2026',
      type: 'personal',
      artifact: 'telemetry',
      imgLight: 'assets/img/mong87-light.svg',
      imgDark: 'assets/img/mong87-dark.svg',
      urlLabel: 'github.com/Mong87/Mong87',
      stack: ['Python', 'GitHub Actions', 'WakaTime', 'SVG'],
      d: 'Hourly GitHub Actions script in Python that pulls GitHub commit history and WakaTime coding stats, then renders custom light and dark SVG cards for my profile README.',
      links: [
        ['Profile', 'https://github.com/Mong87'],
        ['GitHub', 'https://github.com/Mong87/Mong87']
      ]
    },
    {
      t: 'Student Grade Manager CLI',
      tag: 'Python CLI',
      year: '2026',
      type: 'coursework',
      artifact: 'gradecli',
      urlLabel: 'python3 grade_manager.py',
      stack: ['Python', 'Pandas', 'JSON'],
      d: 'Command-line student grading tool written in Python. Calculates weighted final scores (30% Assignments, 30% Midterm, 40% Final), assigns A–E letter grades, and exports JSON.',
      links: [
        ['GitHub', 'https://github.com/Mong87/basic-programming-projects']
      ]
    },
    {
      t: 'Pharmaceutical Inventory Schema',
      tag: '3NF Schema',
      year: '2026',
      type: 'coursework',
      artifact: 'inventory',
      urlLabel: 'inventory_3nf.sql',
      stack: ['MySQL', 'ERD', 'LRS', 'Normalization'],
      d: 'Normalized 3NF relational schema for a pharmaceutical raw-material warehouse covering supplier orders, goods receipt, storage stock, production requisitions, and stock dispatch.',
      links: [
        ['GitHub', 'https://github.com/Mong87']
      ],
      s: [
        ['ERD & LRS',
         'supplier(id_supplier*, name, contact); material(id_material*, name, unit, stock); purchase_order(id_order*, id_supplier>supplier:supplies, order_date); goods_receipt(id_receipt*, id_order>purchase_order:fulfills, id_material>material:receives, qty, receipt_date); requisition(id_req*, id_material>material:requests, qty, req_date); stock_issue(id_issue*, id_req>requisition:dispatches, issue_date)',
         'Tracks raw-material movement from supplier procurement and receiving through production requisitions and stock issuance.']
      ]
    },
    {
      t: 'Payroll Slip Schema',
      tag: 'Normalization',
      year: '2026',
      type: 'coursework',
      artifact: 'payroll',
      urlLabel: 'payroll_3nf.sql',
      stack: ['MySQL', 'phpMyAdmin', 'Normalization'],
      d: 'Normalization study decomposing a flat unnormalized payroll sheet (UNF) into four 3NF InnoDB tables ready for MySQL and phpMyAdmin.',
      links: [
        ['GitHub', 'https://github.com/Mong87']
      ],
      s: [
        ['Unnormalized (UNF)',
         'payroll_raw(id_slip*, employee_name, job_title, base_salary, period, component_name, component_type, amount)',
         'Single flat table: every allowance or deduction row repeats the employee name, job title, and base salary.'],
        ['Third Normal Form (3NF)',
         'position(id_position*, title, base_salary); employee(id_employee*, name, id_position>position:holds); payslip(id_slip*, id_employee>employee:receives, period, total); payslip_item(id_item*, id_slip>payslip:contains, component, type, amount)',
         'Separates job positions, employees, payslip headers, and itemized allowances/deductions cleanly.']
      ]
    }
  ],

  skills: {
    'Databases': ['MySQL', 'ERD', 'LRS', 'Normalization', 'phpMyAdmin'],
    'Web': ['PHP', 'JavaScript', 'HTML', 'CSS', 'Firebase'],
    'Tooling': ['Python', 'Pandas', 'GitHub Actions', 'WakaTime', 'SVG']
  },

  cv: [
    {
      w: '2025 — Present',
      t: 'Computer Science Student (@Mong87)',
      d: 'Building full-stack web apps, Python automation scripts, and normalized MySQL database projects on GitHub.'
    },
    {
      w: 'Dec 2026',
      t: 'JOMOKCINEMA',
      d: 'Designed the 3NF db_jomokcinema database (13 tables and views) and built a cinema ticketing platform in PHP/MySQL with a Cloud Run deployment.'
    },
    {
      w: 'Sep 2026',
      t: 'Coding Camp powered by DBS Foundation (Dicoding)',
      d: 'Completed verified certifications in Web Programming Fundamentals (41 hrs) and Introduction to Financial Literacy (6 hrs).'
    },
    {
      w: 'Jun — Dec 2026',
      t: 'Habit Tracker & Profile Telemetry',
      d: 'Shipped a framework-free Habit Tracker on GitHub Pages and automated hourly GitHub + WakaTime SVG status cards in Python.'
    },
    {
      w: 'Oct 2025 — Apr 2026',
      t: 'Database Systems & Python Coursework',
      d: 'Completed Dicoding Data Science Fundamentals, built a Python/Pandas student grading CLI, and designed 3NF inventory and payroll schemas.'
    }
  ],

  certs: [
    {
      t: 'Web Programming Fundamentals',
      o: 'Dicoding Indonesia · Google Developers ATP',
      d: 'Sep 2026',
      fullDate: '10 Sep 2026 – 10 Sep 2029',
      id: '53XEMJG10PRN',
      hrs: '41 hrs',
      img: 'assets/img/cert-web.jpg',
      pdf: 'assets/certs/dicoding-web-programming.pdf',
      url: 'https://www.dicoding.com/certificates/53XEMJG10PRN'
    },
    {
      t: 'Introduction to Financial Literacy',
      o: 'Dicoding Indonesia · Coding Camp DBS Foundation',
      d: 'Sep 2026',
      fullDate: '09 Sep 2026 – 09 Sep 2029',
      id: 'JLX1KLE3JP72',
      hrs: '6 hrs',
      img: 'assets/img/cert-finance.jpg',
      pdf: 'assets/certs/dicoding-financial-literacy.pdf',
      url: 'https://www.dicoding.com/certificates/JLX1KLE3JP72'
    },
    {
      t: 'Data Science Fundamentals',
      o: 'Dicoding Indonesia · Google Developers ATP',
      d: 'Oct 2025',
      fullDate: '27 Oct 2025 – 27 Oct 2028',
      id: '1RXYWGO3MZVM',
      hrs: '11 hrs',
      img: 'assets/img/cert-ds.jpg',
      pdf: 'assets/certs/dicoding-data-science.pdf',
      url: 'https://www.dicoding.com/certificates/1RXYWGO3MZVM'
    }
  ]
};
