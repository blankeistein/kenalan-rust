# Kenalan Rust — aplikasi materi interaktif

Aplikasi web statis untuk belajar bahasa pemrograman **Rust** dari nol, sepenuhnya berbahasa
Indonesia. Tampilannya memakai [Squish UI](https://github.com/blankeistein/squish-ui): tombol dan
kartu yang turun saat ditekan, huruf M PLUS Rounded 1c, dengan tema terang dan gelap. Warnanya
dari [rust-lang.org](https://www.rust-lang.org/): teal `#0b7261` dan kuning `#ffc832`. Dibangun
dengan React, Vite, dan Tailwind CSS v4.

## Isi

- 35 bab berurutan dalam empat jenjang — Pemula (7 bab), Menengah (9), Mahir (9), Veteran (10):
  instalasi, dasar bahasa, kendali alur, input/output dan format teks, membaca error compiler,
  angka/teks/konversi, ownership, struct/enum, koleksi, proyek catatan terminal, error handling,
  closure, generik/trait/lifetime, trait lanjutan (konversi & operator), modul & Cargo, testing,
  pengujian lanjutan, smart pointer, konkurensi, serde & I/O, async, layanan HTTP dengan axum, database sqlx,
  logging & tracing, API dengan autentikasi, regex & waktu, macro, tooling, performa,
  pola desain, struktur data, unsafe/FFI, WebAssembly & embedded, publikasi crate, dan proyek CLI
  pencatat tugas.
- 231 sub-bab bernomor (mis. 4.2). Tiap bab punya daftar isi sendiri, tautan langsung
  `#/bab/<slug>/<sub-bab>`, dan tanda selesai per sub-bab yang disimpan di `localStorage`.
- 323 contoh kode dengan penyorotan sintaks dan tombol salin; 239 di antaranya menyertakan
  blok "Keluaran".
- 85 latihan bersolusi (bisa dibuka/tutup) dan 240 soal kuis dengan pembahasan — setiap bab
  minimal dua latihan dan enam soal.
- Halaman kuis tersendiri per bab (`#/kuis/<slug>`): satu soal per layar, tombol
  Sebelumnya/Periksa/Lanjut dengan pembahasan langsung, lalu skor akhir dan kunci tiap soal.
  Urutan pilihan diacak di setiap percobaan.
  Skor terbaik disimpan di `localStorage`.
- Tiap latihan punya tombol **Playground** yang membuka editor di tab baru dengan kode awal
  latihan tersebut.
- Editor Rust di browser (`#/editor`): rustc + Miri dikompilasi ke WebAssembly, jadi kode
  benar-benar dikompilasi dan dijalankan tanpa server. Versinya Rust 1.100.1 dengan edition
  2024. Program boleh membaca-tulis berkas (di sistem berkas sementara) dan memakai thread,
  tetapi tidak bisa mengakses jaringan atau crate luar. Berkas compiler (±55 MB: `miri.wasm.gz`
  dan sysroot) disimpan di IndexedDB, sehingga refresh halaman tidak mengunduh ulang.
- Progres belajar dan skor kuis disimpan di `localStorage` browser.
- Beranda berbentuk jalur bab dalam lima unit, dengan penanda selesai/aktif, kartu langkah
  berikutnya, peti hadiah di ujung jalur, dan tombol lanjut yang menempel di bawah layar ponsel.
- Pencarian materi (tombol cari atau `Ctrl`/`Cmd` + `K`), tema terang/gelap, dan halaman
  ringkasan sintaks + daftar error compiler yang sering muncul.
- CLI `belajar-rust` (`bin/belajar-rust.mjs`) untuk menjalankan berkas `.rs` di terminal dengan
  Miri yang sama seperti editor.

## Menjalankan

Butuh Node.js 20 atau lebih baru.

```bash
npm install
npm run dev      # http://localhost:3000
```

Build produksi dan pratinjaunya:

```bash
npm run build
npm run preview
```

Pemeriksaan tipe, lalu tes CLI dan materi (rujukan bab, kunci kuis, nomor latihan):

```bash
npm run typecheck
npm test
```

Menjalankan kode Rust dari terminal:

```bash
node bin/belajar-rust.mjs berkas.rs
node bin/belajar-rust.mjs - --json   # baca dari stdin, keluaran mesin
```

## Struktur

```
bin/
└── belajar-rust.mjs      # CLI: jalankan .rs dengan Miri (wasi mini)
alat/
└── miri/                 # membangun ulang public/wasm dari sumber resmi Rust
public/
└── wasm/                 # miri.wasm.gz + pustaka standar (sysroot) untuk editor dan CLI
test/
├── cli.test.mjs          # tes CLI: --help, stdin, error kompilasi, edition 2024, --json
└── materi.test.mjs       # tes materi: rujukan bab, kunci kuis, nomor latihan
src/
├── main.tsx              # bootstrap React + tema awal
├── App.tsx               # routing hash (#/, #/bab/:slug, #/kuis/:slug, #/ringkasan, #/editor)
├── styles/
│   ├── theme.css         # token warna Squish UI (terang/gelap), kedalaman, dan utilitas squish
│   ├── app.css           # Tailwind, huruf, dan sedikit gaya dasar
│   └── code.css          # kelas highlight.js yang mengikuti warna CodeBlock Squish UI
├── components/           # Home, PathList, LessonPage, QuizPage, Prose, CodeBlock, Playground, ...
│   └── ui/               # komponen Squish UI, disalin dari registry-nya
├── lib/                  # highlight, progres, pencarian, miri/wasi, cache-wasm (IndexedDB), draf
└── content/
    ├── types.ts          # tipe Block, Question, Section, Chapter (bahan) dan Bab (siap tampil)
    ├── index.ts          # urutan bab, sub-bab, navigasi, statistik
    └── *.ts              # satu berkas per bab; daftarnya mengikuti urutanBab di index.ts
```

Sub-bab tidak ditulis ulang sebagai struktur terpisah: di berkas materi, blok
`{ kind: 'h', text: 'Judul sub-bab' }` menandai batas sub-bab. `index.ts` (`susunSeksi`) mengangkat
setiap heading menjadi sub-bab bernomor (`4.1`, `4.2`, …), membuat id dari judulnya, dan mengisi
`Bab.sections` — jadi daftar isi, tautan `#/bab/<slug>/<id>`, dan progres per sub-bab semuanya
diturunkan dari satu sumber.

## Memperbarui compiler di editor

`public/wasm` dibangun dari sumber resmi Rust dengan `alat/miri/bangun.sh`. Versinya ditulis di
awal skrip itu, dan `alat/miri/wasi.patch` berisi penyesuaian supaya rustc dan Miri bisa hidup di
WebAssembly (tanpa thread, soket, dan pustaka dinamis). Setelah berkasnya berganti, naikkan `VERSI`
di `src/lib/cache-wasm.ts` supaya browser pembaca membuang compiler lama dari IndexedDB.

## Tampilan

Komponen di `src/components/ui` adalah salinan dari Squish UI. `components.json` sudah disiapkan,
jadi komponen bisa ditambah atau dibandingkan dengan versi terbaru:

```bash
npx shadcn@latest add blankeistein/squish-ui/tabs
npx shadcn@latest add blankeistein/squish-ui/button --diff
```

Untuk mengganti warna, pilih warna di [playground Squish UI](https://squish-ui-eight.vercel.app/),
matikan **White labels** supaya teks tombol tetap terbaca, tekan **Copy theme**, lalu ganti blok
`:root` dan `.dark` di `src/styles/theme.css`.

Pembagian unit di beranda ada di `UNIT` pada `src/components/PathList.tsx`.

## Menambah atau mengubah materi

Materi adalah data TypeScript, bukan HTML. Satu bab = satu berkas `src/content/*.ts` yang
memenuhi tipe `Chapter`. `number` diabaikan saat tampil: nomor bab diturunkan dari posisi di
array `urutanBab`, jadi menyisipkan bab baru tidak membuat nomor lama salah. `level` harus salah
satu dari `Pemula | Menengah | Mahir | Veteran`.

Untuk merujuk bab lain, tulis `bab [[bab:ownership]]`, bukan nomornya. Penanda itu diganti nomor bab
yang sedang berlaku, dan slug yang salah langsung menjadi error. Kuis tidak perlu memikirkan posisi
jawaban karena pilihannya diacak, tetapi panjang jawaban benar jangan sampai mencolok.

```ts
{
  number: 24,
  slug: 'topik-baru',
  title: 'Judul Bab',
  subtitle: 'Satu kalimat penjelas.',
  summary: 'Ringkasan singkat bab.',
  minutes: 20,
  level: 'Mahir',
  goals: ['Tujuan belajar pertama'],
  blocks: [
    { kind: 'p', text: 'Paragraf mendukung `kode` dan **tebal**.' },
    { kind: 'h', text: 'Judul sub-bab pertama' }, // jadi 24.2 kalau ada pengantar
    { kind: 'code', lang: 'rust', title: 'src/main.rs', code: `fn main() {}`, output: `...` },
    { kind: 'callout', tone: 'tip', title: 'Judul', text: 'Isi catatan.' },
    { kind: 'exercise', title: 'Latihan 1 — Judul', prompt: 'Instruksi.', solution: 'fn main() {}' },
  ],
  quiz: [{ q: 'Pertanyaan?', options: ['A', 'B', 'C', 'D'], answer: 1, explain: 'Pembahasan.' }],
}
```

Daftarkan bab baru di array `urutanBab` pada `src/content/index.ts`; nomor bab, daftar di menu,
tombol "berikutnya", pencarian, dan statistik mengikuti urutan itu. Blok sebelum heading pertama
otomatis menjadi sub-bab "Pengantar".

Saat menulis contoh kode, jalankan dulu di proyek cargo kecil dan tempel keluaran aslinya ke
kolom `output`. Jangan menulis contoh yang tidak dieksekusi.
