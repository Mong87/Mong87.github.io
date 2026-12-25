# Portofolio

Buka `index.html` dengan klik dua kali (tidak perlu server). Untuk online, unggah seluruh folder ini ke GitHub Pages, Netlify, atau Vercel.

## Struktur

```
portofolio/
├─ index.html        kerangka halaman (HTML saja)
├─ data/
│  └─ content.js     <- isi yang kamu rawat: nama, kontak, lagu, proyek, CV, sertifikat, skill
├─ css/              tokens.css (warna & huruf), base, layout, lalu satu file per komponen
├─ js/               perilaku per fitur. Urutan dimuat ada di bagian bawah index.html
└─ assets/
   ├─ img/           foto (foto.webp, foto-latar.jpg) dan foto sertifikat
   └─ audio/         berkas lagu (.mp3) untuk pemutar musik di bagian Tentang
```

## Merawat isi: cukup sunting `data/content.js`

**Mengganti identitas:** ubah `nama`, `email`, `github`, `linkedin`, `cvUrl` di bagian atas.

**Menambah lagu:** taruh berkas `.mp3` di `assets/audio/`, lalu salin satu baris di `music`.

```js
{title:'Judul Lagu',artist:'Nama Artis',src:'assets/audio/judul.mp3',spotify:'https://open.spotify.com/...'}
```

Kalau lagunya lebih dari satu, daftar putar otomatis muncul di bawah pemutar.

**Menambah proyek:** salin satu blok di `projects` dan ubah isinya.

```js
{t:'Judul proyek baru',type:'pribadi',stack:['PHP native','MySQL'],
 d:'Deskripsi singkatnya.',links:[['Demo','#'],['Kode','https://github.com/akunmu/repo']]},
```

Filter teknologi, tabel di konsol SQL, dan jumlah proyek ikut terbarui sendiri.

**Menambah rancangan data (ERD/LRS):** tambahkan `s:` (opsional) ke proyek.
ERD digambar dengan notasi Chen (persegi = entitas, oval = atribut, belah ketupat = relasi). Kolom FK tidak digambar sebagai oval karena sudah diwakili relasinya; di LRS FK tetap tampil.
Satu tahap = `[label, spesifikasi, keterangan]`. Spesifikasi: `tabel(kolom*, kolom_fk>tabel_tujuan:kata_kerja, kolom) ; tabel_lain(...)`
`*` = primary key, `>` = foreign key. Tahap terakhir = ERD akhir. Dari satu spesifikasi ini muncul ERD, LRS, data contoh, kamus data, dan kode SQL.

**Menambah sertifikat:** tambah objek di `certs` (`t` judul, `o` penyelenggara, `d` tanggal, `img` lokasi gambar di `assets/img/`).

**CV dan skill:** tambah objek di `cv`, atau tambah nama di `skills`.

## Tampilan

- Semua warna dan huruf ada di `css/tokens.css`. Ganti `--acc` (vermilion) atau `--acc-2` (amber) untuk mengubah aksen utama.
- Huruf: Fraunces untuk judul, Archivo untuk teks, Space Mono khusus untuk SQL & tipe field database.
- Interaksi utama: paralaks tipografi kinetis Hero + efek gulir tautan + scroll reveal (`js/motion.js`), menu tirai melingkar 3 lapis (`js/menu.js`), sampul 3D tilt + lensa kaca optik (`js/lens.js`), pemutar audio natif + Spotify embed (`js/music.js`), garis lini masa CV yang menyala saat scroll, serta **kanvas spasial 3D ERD/LRS** (`js/projects.js`) yang bisa digeser, dizoom, dimiringkan 3D, dan ditarik langsung tiap entitas/tabelnya.
- Semua animasi otomatis berhenti jika `prefers-reduced-motion` aktif.

## Lain-lain

- **Gambar sertifikat:** taruh di `assets/img/`, misalnya `assets/img/sertifikat-1.jpg`.
- **Urutan JS penting.** `<script>` di bawah `index.html` dimuat berurutan dan berbagi variabel global.
