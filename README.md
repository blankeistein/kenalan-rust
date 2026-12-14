# Kenalan Rust — aplikasi materi interaktif

Aplikasi web statis untuk belajar bahasa pemrograman **Rust** dari nol, sepenuhnya berbahasa
Indonesia. Palet dan tipografi mengikuti [rust-lang.org](https://www.rust-lang.org/): teal
`#0b7261`, tinta `#2a3439`, aksen kuning `#ffc832` dan indigo `#2e2459`, radius 24px pada kartu
dan 16px pada tombol, huruf Nunito, dengan tema terang dan gelap. Dibangun dengan React + Vite.

## Isi

- 35 bab berurutan dalam empat jenjang — Pemula (7 bab), Menengah (9), Mahir (9), Veteran (10):
  instalasi, dasar bahasa, kendali alur, input/output dan format teks, membaca error compiler,
  angka/teks/konversi, ownership, struct/enum, koleksi, proyek catatan terminal, error handling,
  closure, generik/trait/lifetime, trait lanjutan (konversi & operator), modul & Cargo, testing,
  pengujian lanjutan, smart pointer, konkurensi, async, layanan HTTP dengan axum, database sqlx,
  logging & tracing, API dengan autentikasi, serde & I/O, regex & waktu, macro, tooling, performa,
  pola desain, struktur data, unsafe/FFI, WebAssembly & embedded, publikasi crate, dan proyek CLI
  pencatat tugas.
- 229 sub-bab bernomor (mis. 4.2). Tiap bab punya daftar isi sendiri, tautan langsung
  `#/bab/<slug>/<sub-bab>`, dan tanda selesai per sub-bab yang disimpan di `localStorage`.
- 318 contoh kode dengan penyorotan sintaks dan tombol salin; 236 di antaranya menyertakan
  blok "Keluaran".
- 84 latihan bersolusi (bisa dibuka/tutup) dan 240 soal kuis dengan pembahasan — setiap bab
  minimal dua latihan dan enam soal.
- Halaman kuis tersendiri per bab (`#/kuis/<slug>`): satu soal per layar, tombol
  Sebelumnya/Periksa jawaban/Soal berikutnya, lalu skor akhir dengan pembahasan tiap soal.
  Skor terbaik disimpan di `localStorage`.
- Tiap latihan punya tombol **Playground** yang membuka editor di tab baru dengan kode awal
  latihan tersebut.
- Editor Rust di browser (`#/editor`): rustc + Miri dikompilasi ke WebAssembly, jadi kode
  benar-benar dikompilasi dan dijalankan tanpa server. Berkas compiler (±58 MB: `miri.wasm.gz`
  dan sysroot) disimpan di IndexedDB, sehingga refresh halaman tidak mengunduh ulang.
- Progres belajar dan skor kuis disimpan di `localStorage` browser.
- Beranda berbentuk jalur bab (langkah per bab) dengan penanda selesai/aktif, kartu langkah
  berikutnya, dan tombol lanjut yang menempel di bawah layar ponsel.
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

Pemeriksaan tipe dan tes CLI:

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
test/
└── cli.test.mjs          # tes CLI: --help, stdin, error kompilasi, --json
src/
├── main.tsx              # bootstrap React + tema awal
├── App.tsx               # routing hash (#/, #/bab/:slug, #/kuis/:slug, #/ringkasan, #/editor)
├── styles/
│   ├── tokens.css        # token desain: palet rust-lang.org, tipografi, radius, elevasi, tema gelap
│   ├── app.css           # komponen: top bar, drawer, kartu, chip, kuis, dialog
│   ├── sub-bab.css       # daftar isi bab, judul sub-bab, badge jenjang
│   └── code.css          # tema highlight.js yang mengikuti token
├── components/           # Home, LessonPage, QuizPage, Prose, CodeBlock, Playground, CodeEditor, ...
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

## Menambah atau mengubah materi

Materi adalah data TypeScript, bukan HTML. Satu bab = satu berkas `src/content/*.ts` yang
memenuhi tipe `Chapter`. `number` diabaikan saat tampil: nomor bab diturunkan dari posisi di
array `urutanBab`, jadi menyisipkan bab baru tidak membuat nomor lama salah. `level` harus salah
satu dari `Pemula | Menengah | Mahir | Veteran`.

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
    { kind: 'exercise', title: 'Latihan', prompt: 'Instruksi.', solution: 'fn main() {}' },
  ],
  quiz: [{ q: 'Pertanyaan?', options: ['A', 'B'], answer: 1, explain: 'Pembahasan.' }],
}
```

Daftarkan bab baru di array `urutanBab` pada `src/content/index.ts`; nomor bab, daftar di menu,
tombol "berikutnya", pencarian, dan statistik mengikuti urutan itu. Blok sebelum heading pertama
otomatis menjadi sub-bab "Pengantar".

Saat menulis contoh kode, jalankan dulu di proyek cargo kecil dan tempel keluaran aslinya ke
kolom `output`. Jangan menulis contoh yang tidak dieksekusi.
