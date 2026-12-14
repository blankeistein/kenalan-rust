# Kenalan Rust — aplikasi materi interaktif

Aplikasi web statis untuk belajar bahasa pemrograman **Rust** dari nol, sepenuhnya berbahasa
Indonesia. Tampilan mengikuti sistem desain Duolingo: hijau `#58cc02`, teks `#3c3c3c`, radius 12px,
grid 10px, tombol "bertumpuk" dan tipografi Nunito yang tebal, dengan React + Vite.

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
- Progres belajar dan skor kuis terbaik disimpan di `localStorage` browser.
- Beranda berbentuk jalur bab (langkah per bab) dengan penanda selesai/aktif, kartu langkah
  berikutnya, dan tombol lanjut yang menempel di bawah layar ponsel.
- Pencarian materi (tombol cari atau `Ctrl`/`Cmd` + `K`), tema terang/gelap, dan halaman
  ringkasan sintaks + daftar error compiler yang sering muncul.
- Editor Rust di browser (`#/editor`): rustc + Miri diompilasikan ke WebAssembly, jadi kode
  benar-benar dikompilasi dan dijalankan tanpa server.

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

Pemeriksaan tipe:

```bash
npm run typecheck
```

## Struktur

```
src/
├── main.tsx              # bootstrap React + tema awal
├── App.tsx               # routing hash (#/, #/bab/:slug, #/ringkasan, #/editor), progres, pencarian
├── styles/
│   ├── tokens.css        # token desain: palet hijau/putih, tipografi, radius, elevasi
│   ├── app.css           # komponen: top bar, drawer, kartu, chip, kuis, dialog
│   ├── sub-bab.css       # daftar isi bab, judul sub-bab, badge jenjang
│   └── code.css          # tema highlight.js yang mengikuti token
├── components/           # Home, LessonPage, Prose, CodeBlock, Quiz, Drawer, Cheatsheet, ...
├── lib/                  # highlight, progres (localStorage), indeks pencarian per sub-bab
└── content/
    ├── types.ts          # tipe Block, Question, Section, Chapter (bahan) dan Bab (siap tampil)
    ├── ch01.ts … ch13.ts # materi per bab
    ├── input-keluaran.ts debugging.ts angka-teks.ts  # bab Pemula tambahan
    ├── proyek-pemula.ts                              # proyek tingkat Pemula
    ├── trait-lanjut.ts web-http.ts                   # bab Mahir & Veteran tambahan
    ├── testing-lanjut.ts regex-waktu.ts              # pengujian lanjutan, regex & waktu
    ├── database-sqlx.ts log-tracing.ts api-auth.ts   # database, observability, autentikasi
    ├── struktur-data.ts                              # linked list, tree, graph, iterator
    ├── closures.ts smart-pointer.ts serde-io.ts macro.ts unsafe-ffi.ts tooling.ts
    ├── performa.ts pola-desain.ts wasm-embedded.ts publikasi.ts
    └── index.ts          # urutan bab, sub-bab, navigasi, statistik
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
