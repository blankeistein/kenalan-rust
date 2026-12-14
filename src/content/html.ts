import type { Chapter } from './types'

export const babHtml: Chapter[] = [
  {
    number: 1,
    track: 'html',
    slug: 'html-dasar',
    title: 'Dokumen HTML pertama',
    subtitle: 'Struktur wajib sebuah halaman: doctype, head, body, dan elemen.',
    summary: 'Tag, atribut, elemen bersarang, dan kerangka halaman yang selalu dipakai.',
    minutes: 14,
    level: 'Pemula',
    goals: [
      'Menjelaskan beda tag, elemen, dan atribut.',
      'Menulis dokumen HTML lengkap dari nol.',
      'Membuka hasilnya di browser dan memakai DevTools untuk memeriksa struktur.',
      'Mengetahui elemen wajib `head` dan fungsinya masing-masing.',
    ],
    blocks: [
      {
        kind: 'p',
        text: 'HTML (HyperText Markup Language) bukan bahasa pemrograman: tidak ada logika, tidak ada perulangan. HTML hanya **menandai** bagian teks supaya browser tahu bagian mana yang judul, bagian mana yang paragraf, dan bagian mana tautan.',
      },
      {
        kind: 'p',
        text: 'Sebuah elemen ditulis dengan tag pembuka, isi, lalu tag penutup: `<p>Halo</p>`. Tag boleh punya **atribut** yang memberi keterangan tambahan, misalnya `<a href="kontak.html">Kontak</a>`. Atribut selalu berbentuk `nama="nilai"`.',
      },
      {
        kind: 'table',
        head: ['Istilah', 'Contoh', 'Arti'],
        rows: [
          ['Tag', '`<p>`', 'Penanda jenis elemen'],
          ['Atribut', '`href="kontak.html"`', 'Keterangan tambahan pada tag pembuka'],
          ['Elemen', '`<a href="halaman.html">Kontak</a>`', 'Tag pembuka + isi + tag penutup'],
          ['Elemen kosong', '`<img src="a.jpg" alt="…">`', 'Tidak punya isi dan tag penutup'],
        ],
      },
      { kind: 'h', text: 'Kerangka yang selalu sama' },
      {
        kind: 'code',
        lang: 'html',
        title: 'index.html',
        code: `<!DOCTYPE html>
<html lang="id">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Warung Kopi Sari</title>
    <meta name="description" content="Kopi tubruk dan camilan rumahan, buka 07.00–21.00." />
    <link rel="stylesheet" href="gaya.css" />
  </head>
  <body>
    <h1>Warung Kopi Sari</h1>
    <p>Kopi tubruk Rp8.000, gorengan Rp2.000.</p>
  </body>
</html>`,
      },
      {
        kind: 'ul',
        items: [
          '`<!DOCTYPE html>` membuat browser memakai mode standar, bukan mode quirks warisan tahun 90-an.',
          '`lang="id"` memberi tahu pembaca layar dan mesin pencari bahwa isi halaman berbahasa Indonesia — ini memengaruhi cara teks dibacakan.',
          '`<meta charset="utf-8">` wajib ada supaya huruf seperti **é**, **ñ**, dan emoji tidak berubah jadi karakter aneh.',
          '`<meta name="viewport">` mencegah halaman mengecil di HP.',
          '`<title>` muncul di tab browser dan di hasil pencarian.',
        ],
      },
      {
        kind: 'callout',
        tone: 'tip',
        title: 'Cara cepat mencoba',
        text: 'Buat berkas `index.html`, tempel kode di atas, lalu buka dengan browser. Klik kanan → Inspect untuk melihat pohon elemennya dan mengubah teks secara langsung tanpa menyimpan berkas.',
      },
      { kind: 'h', text: 'Bersarang, bukan bersebelahan' },
      {
        kind: 'code',
        lang: 'html',
        title: 'Bersarang benar dan salah',
        code: `<!-- Benar: tag ditutup dari dalam ke luar -->
<p>Saya suka <strong>kopi</strong> dan <em>teh</em>.</p>

<!-- Salah: saling menyilang, browser akan menebak sendiri -->
<p>Saya suka <strong>kopi <em>dan teh</strong></em>.</p>`,
      },
      {
        kind: 'exercise',
        title: 'Latihan: kartu menu',
        prompt: 'Buat dokumen HTML berisi satu kartu menu: judul `h1` nama warung, satu paragraf deskripsi, dan daftar `<ul>` berisi tiga menu beserta harganya.',
        lang: 'html',
        solution: `<!DOCTYPE html>
<html lang="id">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Menu Warung Sari</title>
  </head>
  <body>
    <h1>Warung Sari</h1>
    <p>Masakan rumahan, buka setiap hari 07.00–21.00.</p>
    <ul>
      <li>Nasi goreng — Rp15.000</li>
      <li>Mie ayam — Rp13.000</li>
      <li>Es teh manis — Rp4.000</li>
    </ul>
  </body>
</html>`,
      },
    ],
    quiz: [
      {
        q: 'Apa fungsi `<!DOCTYPE html>`?',
        options: [
          'Memberi tahu browser bahwa dokumen memakai HTML modern (mode standar)',
          'Menentukan judul halaman di tab browser',
          'Mengimpor pustaka CSS',
        ],
        answer: 0,
        explain:
          'Tanpa doctype, sebagian browser memakai quirks mode yang membuat perhitungan ukuran dan layout berbeda dari standar.',
      },
      {
        q: 'Manakah penulisan yang benar?',
        options: [
          '<p>Halo <strong>dunia</strong></p>',
          '<p>Halo <strong>dunia</p></strong>',
          '<p>Halo <strong>dunia<p></strong>',
        ],
        answer: 0,
        explain: 'Elemen ditutup dari yang paling dalam. Menyilang tag membuat browser menebak strukturnya.',
      },
      {
        q: 'Di mana `<title>` harus diletakkan?',
        options: ['Di dalam `<head>`', 'Di dalam `<body>`', 'Di luar `<html>`'],
        answer: 0,
        explain: '`<title>` adalah metadata dokumen, jadi tempatnya di dalam `<head>`.',
      },
    ],
  },
  {
    number: 2,
    track: 'html',
    slug: 'html-teks',
    title: 'Teks, tautan, gambar, dan daftar',
    subtitle: 'Elemen yang membentuk 90% isi halaman mana pun.',
    summary: 'Heading berjenjang, paragraf, tautan absolut dan relatif, gambar dengan alt, serta daftar.',
    minutes: 16,
    level: 'Pemula',
    goals: [
      'Memakai heading `h1`–`h6` sesuai tingkatan, bukan sesuai ukuran huruf.',
      'Membedakan tautan relatif, absolut, dan anchor di halaman yang sama.',
      'Menulis atribut `alt` yang berguna, atau kosong bila gambar murni hiasan.',
      'Memilih antara `<ul>`, `<ol>`, dan `<dl>`.',
    ],
    blocks: [
      {
        kind: 'p',
        text: 'Heading bukan alat memperbesar huruf. Ia adalah **peta dokumen**: pembaca layar bisa melompat dari satu `h2` ke `h2` berikutnya, dan mesin pencari memakainya untuk memahami topik. Jadi jangan pernah memilih `h3` karena ukurannya pas — pilih karena hierarkinya tepat, lalu atur ukuran dengan CSS.',
      },
      {
        kind: 'callout',
        tone: 'warn',
        title: 'Satu `h1` per halaman',
        text: 'Satu `h1` sebagai judul utama, lalu `h2` untuk bagian besar dan `h3` untuk subbagian. Melompat dari `h2` ke `h4` membuat struktur sulit diikuti.',
      },
      { kind: 'h', text: 'Tautan' },
      {
        kind: 'code',
        lang: 'html',
        title: 'Tiga jenis href',
        code: `<!-- Relatif: dari halaman ini ke berkas tetangga -->
<a href="kontak.html">Halaman kontak</a>

<!-- Absolut: alamat lengkap, dipakai untuk situs lain -->
<a href="https://developer.mozilla.org/id/docs/Web/HTML">Dokumentasi MDN</a>

<!-- Anchor: lompat ke elemen ber-id sama di halaman ini -->
<a href="#harga">Lihat harga</a>
...
<h2 id="harga">Daftar harga</h2>

<!-- Membuka tab baru: sertakan rel agar tab baru tidak bisa mengakses halaman ini -->
<a href="https://example.com" target="_blank" rel="noopener noreferrer">Buka tab baru</a>`,
      },
      {
        kind: 'p',
        text: 'Teks tautan harus bermakna. “Klik di sini” tidak berguna ketika pembaca layar menampilkan daftar semua tautan halaman. Tulis tujuan tautannya: “Panduan pemasangan Python”.',
      },
      { kind: 'h', text: 'Gambar dan alt' },
      {
        kind: 'code',
        lang: 'html',
        title: 'Gambar',
        code: `<!-- Gambar bermakna: alt menjelaskan isinya -->
<img
  src="foto/kopi-tubruk.jpg"
  alt="Secangkir kopi tubruk di atas meja kayu"
  width="640"
  height="480"
  loading="lazy"
/>

<!-- Gambar hiasan: alt kosong supaya dilewati pembaca layar -->
<img src="pola-garis.svg" alt="" aria-hidden="true" />

<!-- Gambar di dalam tautan: alt menjelaskan tujuan tautannya -->
<a href="menu.html"><img src="menu.svg" alt="Buka daftar menu" /></a>`,
      },
      {
        kind: 'ul',
        items: [
          'Selalu isi `width` dan `height` (angka asli gambar) agar halaman tidak melompat saat gambar selesai dimuat — ini penyebab utama Cumulative Layout Shift yang buruk.',
          '`loading="lazy"` menunda gambar di bawah layar sampai dibutuhkan.',
          'Format modern: `.webp` atau `.avif` untuk foto, `.svg` untuk ikon dan logo.',
        ],
      },
      { kind: 'h', text: 'Daftar' },
      {
        kind: 'code',
        lang: 'html',
        title: 'Tiga jenis daftar',
        code: `<ul>            <!-- urutan tidak penting -->
  <li>Kopi</li>
  <li>Teh</li>
</ul>

<ol>            <!-- urutan penting: langkah -->
  <li>Panaskan air</li>
  <li>Tuang ke cangkir</li>
</ol>

<dl>            <!-- pasangan istilah dan penjelasan -->
  <dt>Espresso</dt>
  <dd>Kopi pekat 30 ml dari mesin bertekanan.</dd>
</dl>`,
      },
      {
        kind: 'exercise',
        title: 'Latihan: halaman resep',
        prompt: 'Tulis satu halaman resep: `h1` nama resep, satu paragraf pengantar, `h2` “Bahan” dengan daftar `<ul>`, dan `h2` “Langkah” dengan daftar `<ol>`. Tambahkan satu gambar dengan alt yang menjelaskan isinya.',
        lang: 'html',
        solution: `<h1>Kopi tubruk sederhana</h1>
<p>Resep warung yang bisa dibuat tanpa mesin mahal.</p>

<h2>Bahan</h2>
<ul>
  <li>2 sendok makan kopi bubuk</li>
  <li>150 ml air mendidih</li>
  <li>Gula secukupnya</li>
</ul>

<h2>Langkah</h2>
<ol>
  <li>Masukkan kopi dan gula ke cangkir.</li>
  <li>Tuang air mendidih perlahan.</li>
  <li>Diamkan dua menit, lalu aduk sebelum diminum.</li>
</ol>

<img src="kopi.jpg" alt="Kopi tubruk di cangkir kaca dengan uap" width="640" height="480" />`,
      },
    ],
    quiz: [
      {
        q: 'Kapan `alt` sebaiknya dikosongkan?',
        options: [
          'Saat gambar murni hiasan dan tidak menambah informasi',
          'Saat gambar berupa foto kegagalan pemuatan',
          'Selalu, agar kode lebih pendek',
        ],
        answer: 0,
        explain: 'Alt kosong membuat pembaca layar melewati gambar hiasan, bukan membacakan nama berkas yang tidak berguna.',
      },
      {
        q: 'Mengapa `width` dan `height` pada `<img>` penting?',
        options: [
          'Memberi tahu browser ukuran rasio sehingga layout tidak melompat saat gambar dimuat',
          'Memperkecil ukuran berkas gambar',
          'Wajib untuk SEO judul',
        ],
        answer: 0,
        explain: 'Dengan rasio yang diketahui lebih awal, browser menyediakan ruang yang tepat dan mencegah layout shift.',
      },
      {
        q: 'Mana yang paling tepat untuk langkah-langkah berurutan?',
        options: ['`<ol>`', '`<ul>`', '`<dl>`'],
        answer: 0,
        explain: '`<ol>` dipakai bila urutan berpengaruh; daftar bahan yang urutannya bebas cukup `<ul>`.',
      },
    ],
  },
  {
    number: 3,
    track: 'html',
    slug: 'html-form',
    title: 'Form dan input',
    subtitle: 'Mengumpulkan data tanpa membuat pengguna bingung atau salah isi.',
    summary: 'Label, tipe input, validasi bawaan, tombol, dan fieldset yang bisa diakses keyboard.',
    minutes: 18,
    level: 'Pemula',
    goals: [
      'Menghubungkan setiap input dengan label yang bisa diklik.',
      'Memilih `type` input yang memunculkan keyboard tepat di HP.',
      'Memakai validasi bawaan HTML dan atribut `autocomplete`.',
      'Mengatur form dengan `fieldset` dan `legend`.',
    ],
    blocks: [
      {
        kind: 'p',
        text: 'Form yang baik mengurangi pekerjaan pengguna: keyboard yang tepat di HP, autofill nama dan email, pesan kesalahan yang jelas, dan label yang selalu terlihat. Sebagian besar itu sudah gratis dari HTML — asalkan atributnya dipakai.',
      },
      {
        kind: 'code',
        lang: 'html',
        title: 'Form pendaftaran',
        code: `<form action="/daftar" method="post">
  <fieldset>
    <legend>Data akun</legend>

    <label for="nama">Nama panggilan</label>
    <input id="nama" name="nama" type="text" autocomplete="nickname" required />

    <label for="email">Email</label>
    <input
      id="email"
      name="email"
      type="email"
      autocomplete="email"
      required
      aria-describedby="email-bantuan"
    />
    <p id="email-bantuan">Kami kirim tautan verifikasi ke alamat ini.</p>

    <label for="sandi">Kata sandi</label>
    <input
      id="sandi"
      name="sandi"
      type="password"
      minlength="8"
      autocomplete="new-password"
      required
    />
  </fieldset>

  <label>
    <input type="checkbox" name="setuju" value="ya" required />
    Saya setuju pada ketentuan layanan
  </label>

  <button type="submit">Buat akun</button>
</form>`,
      },
      {
        kind: 'table',
        head: ['Atribut', 'Efek'],
        rows: [
          ['`required`', 'Form tidak bisa dikirim bila kosong; browser menandai dengan `:invalid`'],
          ['`type="email"`', 'Memeriksa bentuk dasar email dan memunculkan tombol @ di keyboard HP'],
          ['`minlength` / `maxlength`', 'Membatasi panjang isian'],
          ['`autocomplete`', 'Memungkinkan isian otomatis; `new-password` mencegah sandi lama terisi'],
          ['`aria-describedby`', 'Menghubungkan input dengan teks bantuan agar dibacakan pembaca layar'],
          ['`fieldset` + `legend`', 'Mengelompokkan isian terkait, dibacakan sebagai judul grup'],
        ],
      },
      { kind: 'h', text: 'Tipe input yang sering terlupakan' },
      {
        kind: 'table',
        head: ['type', 'Dipakai untuk'],
        rows: [
          ['`tel`', 'Nomor telepon (keyboard angka)'],
          ['`url`', 'Alamat situs, memunculkan tombol .com di iOS'],
          ['`number`', 'Angka dengan tombol naik/turun; jangan dipakai untuk kode pos atau nomor kartu'],
          ['`date`', 'Tanggal dengan pemilih bawaan'],
          ['`search`', 'Kolom pencarian dengan tombol hapus'],
        ],
      },
      {
        kind: 'callout',
        tone: 'warn',
        title: 'Label selalu eksplisit',
        text: 'Jangan mengganti label dengan `placeholder`. Placeholder hilang begitu mulai mengetik, dan kontrasnya sering di bawah 4.5:1. Contoh di atas memakai `placeholder` hanya untuk petunjuk format, bukan pengganti label.',
      },
      {
        kind: 'code',
        lang: 'html',
        title: 'Kotak pilihan',
        code: `<label for="kota">Kota</label>
<select id="kota" name="kota">
  <option value="">Pilih kota</option>
  <optgroup label="Jawa">
    <option value="jkt">Jakarta</option>
    <option value="sby">Surabaya</option>
  </optgroup>
  <optgroup label="Sumatra">
    <option value="mdn">Medan</option>
  </optgroup>
</select>

<label for="catatan">Catatan pesanan</label>
<textarea id="catatan" name="catatan" rows="4" maxlength="300"></textarea>`,
      },
      {
        kind: 'exercise',
        title: 'Latihan: form pesanan',
        prompt: 'Buat form pesanan kopi: nama pemesan (wajib), jumlah cangkir (angka 1–10), pilihan suhu `select` (panas/dingin), dan tombol kirim. Semua isian harus punya label yang terhubung.',
        lang: 'html',
        solution: `<form action="/pesan" method="post">
  <label for="pemesan">Nama pemesan</label>
  <input id="pemesan" name="pemesan" type="text" autocomplete="name" required />

  <label for="jumlah">Jumlah cangkir</label>
  <input id="jumlah" name="jumlah" type="number" min="1" max="10" value="1" required />

  <label for="suhu">Suhu</label>
  <select id="suhu" name="suhu">
    <option value="panas">Panas</option>
    <option value="dingin">Dingin</option>
  </select>

  <button type="submit">Pesan sekarang</button>
</form>`,
      },
    ],
    quiz: [
      {
        q: 'Mengapa `placeholder` tidak boleh menggantikan `<label>`?',
        options: [
          'Placeholder hilang saat mengetik dan sering berkontras rendah',
          'Placeholder tidak bisa dibaca browser',
          'Placeholder hanya bekerja di `<textarea>`',
        ],
        answer: 0,
        explain: 'Label permanen membantu semua orang, termasuk yang memakai pembaca layar dan yang mudah lupa isian mana yang sedang diisi.',
      },
      {
        q: 'Atribut apa yang membuat isian wajib diisi?',
        options: ['`required`', '`mandatory`', '`validate`'],
        answer: 0,
        explain: '`required` adalah validasi bawaan HTML; browser menolak mengirim form dan menampilkan pesan.',
      },
      {
        q: 'Untuk nomor telepon, `type` mana yang paling tepat di HP?',
        options: ['`tel`', '`number`', '`text`'],
        answer: 0,
        explain: '`tel` memunculkan keyboard angka tanpa memaksa validasi angka, cocok untuk nomor dengan `+` dan spasi.',
      },
    ],
  },
  {
    number: 4,
    track: 'html',
    slug: 'html-semantik',
    title: 'HTML semantik dan aksesibilitas',
    subtitle: 'Struktur yang bisa dinavigasi pembaca layar dan dipahami mesin pencari.',
    summary: 'Elemen landmark, urutan heading, atribut ARIA secukupnya, dan halaman profil lengkap.',
    minutes: 20,
    level: 'Menengah',
    goals: [
      'Menyusun halaman dengan header, nav, main, section, article, dan footer.',
      'Memahami kapan atribut ARIA perlu dan kapan justru merusak.',
      'Memastikan halaman bisa dipakai hanya dengan keyboard.',
      'Menulis halaman profil lengkap yang lolos pemeriksaan dasar aksesibilitas.',
    ],
    blocks: [
      {
        kind: 'p',
        text: 'Elemen semantik adalah elemen yang **namanya menjelaskan perannya**. `<div>` tidak berarti apa-apa; `<nav>` berarti sekumpulan tautan navigasi. Pembaca layar menyediakan pintasan untuk melompat langsung ke `main`, ke `nav`, atau ke daftar `article` — pintasan itu hanya ada kalau elemennya dipakai.',
      },
      {
        kind: 'code',
        lang: 'html',
        title: 'Struktur halaman',
        code: `<body>
  <header>
    <a href="index.html" aria-label="Beranda Warung Sari">
      <img src="logo.svg" alt="Warung Sari" width="120" height="40" />
    </a>
    <nav aria-label="Navigasi utama">
      <ul>
        <li><a href="menu.html" aria-current="page">Menu</a></li>
        <li><a href="lokasi.html">Lokasi</a></li>
        <li><a href="kontak.html">Kontak</a></li>
      </ul>
    </nav>
  </header>

  <main id="konten">
    <h1>Menu bulan ini</h1>

    <section aria-labelledby="kopi-title">
      <h2 id="kopi-title">Kopi</h2>
      <article>
        <h3>Kopi tubruk</h3>
        <p>Kopi bubuk diseduh langsung, tanpa filter.</p>
      </article>
    </section>
  </main>

  <footer>
    <p>Buka setiap hari 07.00–21.00.</p>
  </footer>
</body>`,
      },
      {
        kind: 'table',
        head: ['Elemen', 'Peran'],
        rows: [
          ['`header`', 'Kepala halaman atau kepala satu artikel'],
          ['`nav`', 'Kumpulan tautan navigasi; beri `aria-label` bila lebih dari satu'],
          ['`main`', 'Isi utama halaman, hanya satu per halaman'],
          ['`section`', 'Kelompok bertema; sebaiknya punya heading sendiri'],
          ['`article`', 'Satuan yang masuk akal bila dipisah dari konteksnya (berita, komentar, kartu produk)'],
          ['`aside`', 'Isi sampingan yang bisa dilewati'],
          ['`footer`', 'Penutup halaman atau artikel'],
        ],
      },
      { kind: 'h', text: 'ARIA: dipakai kalau perlu, bukan sebagai hiasan' },
      {
        kind: 'p',
        text: 'Aturan pertama ARIA: **jangan pakai ARIA bila HTML biasa sudah cukup**. `<button>` sudah punya peran, fokus, dan dukungan Enter/Spasi. Menambahkan `role="button"` pada `<div>` tidak menambahkan perilaku apa pun — kamu harus menulis ulang semuanya, dan biasanya ada satu yang terlupa.',
      },
      {
        kind: 'callout',
        tone: 'tip',
        title: 'Yang benar-benar berguna',
        text: '`aria-label` untuk tautan atau tombol yang hanya berisi ikon, `aria-current="page"` untuk menandai menu aktif, `aria-expanded` untuk menu buka-tutup, dan `aria-describedby` untuk teks bantuan. Sisanya biasanya sudah ditangani elemen yang tepat.',
      },
      {
        kind: 'code',
        lang: 'html',
        title: 'Tombol ikon dan lompat ke konten',
        code: `<!-- Tautan pertama: lompat ke isi utama, disembunyikan sampai difokus -->
<a class="lewati" href="#konten">Lompat ke konten utama</a>

<!-- Tombol ikon butuh nama yang dibacakan -->
<button type="button" aria-label="Tutup keranjang">
  <svg aria-hidden="true" focusable="false">…</svg>
</button>

<!-- Menu buka-tutup: status diumumkan lewat aria-expanded -->
<button type="button" aria-expanded="false" aria-controls="menu-akun">Akun</button>
<ul id="menu-akun" hidden>…</ul>`,
      },
      { kind: 'h', text: 'Uji sendiri dalam satu menit' },
      {
        kind: 'ol',
        items: [
          'Klik di kolom alamat, lalu tekan **Tab** berulang. Setiap kontrol harus mendapat cincin fokus yang kelihatan, berurutan dari atas ke bawah.',
          'Tekan **Enter** dan **Spasi** pada setiap tombol dan tautan; keduanya harus bekerja.',
          'Matikan gambar mentalmu sejenak: baca halaman dari `h1` ke bawah. Apakah urutan judulnya masuk akal?',
          'Jalankan ekstensi pemeriksa aksesibilitas (axe, Lighthouse, atau Lighthouse di DevTools) — perbaiki dulu pelanggaran kontras dan label.',
        ],
      },
      {
        kind: 'exercise',
        title: 'Latihan: halaman profil',
        prompt: 'Susun halaman profil warung dengan `header` berisi logo dan `nav`, `main` berisi `h1`, dua `section` (Tentang, Menu) dengan `h2`, dan `footer` berisi alamat. Tambahkan tautan “Lompat ke konten utama”.',
        lang: 'html',
        solution: `<body>
  <a class="lewati" href="#konten">Lompat ke konten utama</a>

  <header>
    <img src="logo.svg" alt="Warung Sari" width="120" height="40" />
    <nav aria-label="Navigasi utama">
      <ul>
        <li><a href="#tentang">Tentang</a></li>
        <li><a href="#menu">Menu</a></li>
      </ul>
    </nav>
  </header>

  <main id="konten">
    <h1>Warung Sari</h1>

    <section id="tentang">
      <h2>Tentang</h2>
      <p>Berdiri sejak 2011 di Jalan Melati 12, buka setiap hari.</p>
    </section>

    <section id="menu">
      <h2>Menu</h2>
      <ul>
        <li>Kopi tubruk — Rp8.000</li>
        <li>Gorengan — Rp2.000</li>
      </ul>
    </section>
  </main>

  <footer>
    <p>Jalan Melati 12, Yogyakarta</p>
  </footer>
</body>`,
      },
    ],
    quiz: [
      {
        q: 'Kapan `role="button"` pada `<div>` sebaiknya dipakai?',
        options: [
          'Hampir tidak pernah — pakai `<button>` yang sudah membawa perilaku dan aksesibilitasnya',
          'Selalu, agar div bisa diklik',
          'Hanya pada halaman formulir',
        ],
        answer: 0,
        explain: 'Peran ARIA hanya mengubah apa yang dibacakan, bukan perilaku. `<button>` sudah menangani fokus, Enter, dan Spasi.',
      },
      {
        q: 'Berapa banyak `<main>` yang boleh ada dalam satu halaman?',
        options: ['Satu', 'Dua, satu per section', 'Tidak dibatasi'],
        answer: 0,
        explain: '`main` menandai isi utama; lebih dari satu membuat pintasan “lompat ke konten” menjadi ambigu.',
      },
      {
        q: 'Apa guna tautan “Lompat ke konten utama”?',
        options: [
          'Melewati menu navigasi bagi pengguna keyboard dan pembaca layar',
          'Mempercepat pemuatan gambar',
          'Menutup jendela modal',
        ],
        answer: 0,
        explain: 'Tanpa tautan ini, pengguna keyboard harus menekan Tab melewati seluruh menu di setiap halaman.',
      },
    ],
  },
]
