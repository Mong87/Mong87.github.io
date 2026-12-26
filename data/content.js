/* data/content.js: single source of truth for portfolio content.
   100% authentic assets synced with GitHub @Mong87 repositories, real live app screenshots, verified Dicoding credentials, and featured track. */
const CFG = {
  nama: 'Raymond Tompeter Werang',
  handle: 'Mong87',
  email: 'raymondtompeter99@gmail.com',
  github: 'Mong87',
  instagram: 'https://www.instagram.com/raymondtompeterwerang/',
  x: 'https://x.com/mong87_',
  threads: 'https://www.threads.com/@raymondtompeterwerang',
  cvUrl: '#cv',

  lead: 'I architect normalized relational databases and build full-stack web applications with PHP, MySQL, JavaScript, and Python.',
  aboutHeadline: 'I start with clean relational schemas, then build tactile web software around them.',
  about: 'I am Raymond Tompeter Werang (@Mong87), a Computer Science student based in Indonesia focused on web engineering, database normalization, and practical Python automation. What began as university coursework — from the 3NF JOMOKCINEMA platform to warehouse inventory models — evolved into deployed production tools crafted for everyday use.',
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
      tag: 'FULL-STACK · 3NF',
      year: '2026',
      type: 'coursework',
      layout: 'wide',
      artifact: 'jomokcinema',
      urlLabel: 'jomokcinema-821070928982.asia-south1.run.app',
      stack: ['PHP', 'MySQL', 'JavaScript', 'CSS', 'HTML', 'Firebase'],
      d: 'Full-stack cinema ticketing platform built with PHP and MySQL alongside a cloud deployment on Google Cloud Run. Includes admin and customer portals, interactive seat holds, QRIS/VA/cash payments, and the 3NF db_jomokcinema schema.',
      links: [
        ['Live Demo', 'https://jomokcinema-821070928982.asia-south1.run.app'],
        ['Source Code', 'https://github.com/Mong87/jomokcinema']
      ],
      s: [
        ['Unnormalized (UNF)',
         'pemesanan(id_pemesanan*, nama_pelanggan, email, judul_film, genre, nama_cabang, nama_studio, tanggal, jam_mulai, harga, kode_tiket, nama_metode, jumlah)',
         'Single flat booking table: movie, branch, auditorium, schedule, customer, and payment details repeat on every transaction.'],
        ['Second Normal Form (2NF)',
         'film(id_film*, judul, genre, durasi_menit, rating_usia); cabang(id_cabang*, nama_cabang, kota); studio(id_studio*, id_cabang>cabang:located in, nama_studio, tipe); jadwal_tayang(id_jadwal*, id_film>film:screens, id_studio>studio:uses, tanggal, jam_mulai, harga); pemesanan(id_pemesanan*, id_jadwal>jadwal_tayang:books, nama_pelanggan, email, nama_metode, jumlah, status)',
         'Master records for movies, branches, studios, and showtimes are separated to eliminate partial dependencies.'],
        ['Third Normal Form (3NF): db_jomokcinema',
         'film(id_film*, judul, genre, durasi_menit, rating_usia); cabang(id_cabang*, nama_cabang, kota); studio(id_studio*, id_cabang>cabang:located in, nama_studio, tipe); jadwal_tayang(id_jadwal*, id_film>film:screens, id_studio>studio:uses, tanggal, jam_mulai, harga); pelanggan(id_pelanggan*, nama, email, no_hp); pemesanan(id_pemesanan*, id_pelanggan>pelanggan:places, tanggal_pesan, status, kode_bayar); tiket(id_tiket*, id_pemesanan>pemesanan:issues, id_jadwal>jadwal_tayang:for, kode_tiket); pembayaran(id_pembayaran*, id_pemesanan>pemesanan:settles, tanggal_bayar, jumlah, kode_referensi)',
         'Core 3NF model from database/jomokcinema.sql: customers, bookings, seat tickets, and payment settlements are cleanly decoupled.']
      ]
    },
    {
      t: 'Habit Tracker',
      tag: 'WEB APP',
      year: '2026',
      type: 'personal',
      layout: 'side',
      artifact: 'habit',
      img: 'assets/img/real-habit.jpg',
      urlLabel: 'mong87.github.io/habit-tracker',
      stack: ['JavaScript', 'CSS', 'HTML'],
      d: 'Zero-dependency daily habit tracker with no account required. Features six color themes, daily check-ins, stepped targets, and a 12-week contribution heatmap persisted locally in the browser.',
      links: [
        ['Live Demo', 'https://mong87.github.io/habit-tracker/'],
        ['Source Code', 'https://github.com/Mong87/habit-tracker']
      ]
    },
    {
      t: 'Mong87 Profile Telemetry',
      tag: 'AUTOMATION',
      year: '2026',
      type: 'personal',
      layout: 'half',
      artifact: 'telemetry',
      imgLight: 'assets/img/mong87-light.svg',
      imgDark: 'assets/img/mong87-dark.svg',
      urlLabel: 'github.com/Mong87/Mong87 · ./sync --hourly',
      stack: ['Python', 'GitHub Actions', 'WakaTime', 'SVG'],
      d: 'Scheduled Python pipeline running on GitHub Actions that aggregates hourly GitHub commit activity and WakaTime coding telemetry, generating custom light and dark SVG status cards automatically for the profile README.',
      links: [
        ['GitHub Profile', 'https://github.com/Mong87'],
        ['Source Code', 'https://github.com/Mong87/Mong87']
      ]
    },
    {
      t: 'Student Grade Manager CLI',
      tag: 'PYTHON CLI',
      year: '2026',
      type: 'coursework',
      layout: 'half',
      artifact: 'gradecli',
      urlLabel: 'python3 grade_manager.py · data_mahasiswa.json',
      stack: ['Python', 'Pandas', 'JSON'],
      d: 'Command-line grade management tool written in Python for Programming Fundamentals. Computes weighted final scores (30% Assignments, 30% Midterm, 40% Final), assigns A–E grades, and exports structured JSON records.',
      links: [
        ['Source Code', 'https://github.com/Mong87/basic-programming-projects']
      ]
    },
    {
      t: 'Pharmaceutical Inventory Schema',
      tag: '3NF SCHEMA',
      year: '2026',
      type: 'coursework',
      layout: 'half',
      artifact: 'inventory',
      urlLabel: 'inventory_3nf.sql · 6 tables · 5 foreign keys',
      stack: ['MySQL', 'ERD', 'LRS', 'Normalization'],
      d: 'Relational database architecture for a pharmaceutical raw-material warehouse spanning six operational flows: supplier procurement, goods receipt, storage, production requisitions, stock issuance, and reporting.',
      links: [
        ['GitHub Profile', 'https://github.com/Mong87']
      ],
      s: [
        ['ERD & LRS',
         'supplier(id_supplier*, name, contact); material(id_material*, name, unit, stock); purchase_order(id_order*, id_supplier>supplier:supplies, order_date); goods_receipt(id_receipt*, id_order>purchase_order:fulfills, id_material>material:receives, qty, receipt_date); requisition(id_req*, id_material>material:requests, qty, req_date); stock_issue(id_issue*, id_req>requisition:dispatches, issue_date)',
         'Inventory movement from supplier procurement and receiving through production requisitions and stock issuance is tracked in dedicated relational tables.']
      ]
    },
    {
      t: 'Payroll Slip Schema',
      tag: 'NORMALIZATION',
      year: '2026',
      type: 'coursework',
      layout: 'half',
      artifact: 'payroll',
      urlLabel: 'payroll_3nf.sql · UNF → 3NF decomposition',
      stack: ['MySQL', 'phpMyAdmin', 'Normalization'],
      d: 'Database normalization case study transforming a single unnormalized payroll document (UNF) into four 3NF relational tables ready for MySQL and phpMyAdmin deployment.',
      links: [
        ['GitHub Profile', 'https://github.com/Mong87']
      ],
      s: [
        ['Unnormalized (UNF)',
         'payroll_raw(id_slip*, employee_name, job_title, base_salary, period, component_name, component_type, amount)',
         'Single flat table: every allowance or deduction row repeats the employee name, job title, and base salary.'],
        ['Third Normal Form (3NF)',
         'position(id_position*, title, base_salary); employee(id_employee*, name, id_position>position:holds); payslip(id_slip*, id_employee>employee:receives, period, total); payslip_item(id_item*, id_slip>payslip:contains, component, type, amount)',
         'Job roles and employee records are isolated, while itemized allowances and deductions live cleanly in payslip_item.']
      ]
    }
  ],

  skills: {
    'Databases': ['MySQL', 'ERD', 'LRS', 'Normalization', 'phpMyAdmin'],
    'Web Development': ['PHP', 'JavaScript', 'HTML', 'CSS', 'Firebase'],
    'Tooling & Automation': ['Python', 'Pandas', 'GitHub Actions', 'WakaTime', 'SVG']
  },

  cv: [
    {
      w: '2025 — Present',
      t: 'Computer Science Student (@Mong87)',
      d: 'Developing full-stack web applications, Python automation workflows, and normalized relational database architectures on GitHub.'
    },
    {
      w: 'December 2026',
      t: 'JOMOKCINEMA',
      d: 'Architected the 3NF db_jomokcinema database (13 tables and views) and built a cinema ticketing platform in PHP/MySQL with a live cloud edition.'
    },
    {
      w: 'September 2026',
      t: 'Coding Camp powered by DBS Foundation (Dicoding)',
      d: 'Earned verified credentials in Web Programming Fundamentals (41 hours) and Introduction to Financial Literacy (6 hours) through Dicoding Indonesia.'
    },
    {
      w: 'June — December 2026',
      t: 'Habit Tracker & Profile Telemetry',
      d: 'Shipped a framework-free Habit Tracker on GitHub Pages and built an automated Python + GitHub Actions telemetry workflow for GitHub and WakaTime.'
    },
    {
      w: 'Oct 2025 — Apr 2026',
      t: 'Database Systems & Python Coursework',
      d: 'Completed Dicoding Data Science Fundamentals, built a Python/Pandas student grading CLI, and designed 3NF ERD/LRS models for inventory and payroll systems.'
    }
  ],

  /* Verified credentials — click any entry to preview certificate, verify online, or download PDF */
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
