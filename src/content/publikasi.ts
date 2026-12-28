import type { Chapter } from './types'

export const chPublikasi: Chapter = {
  number: 22,
  slug: 'publikasi',
  title: 'Menerbitkan Crate: Dokumentasi, Semver, dan CI',
  subtitle: 'Membuat crate yang bisa dipakai orang lain: nama, lisensi, dokumen yang diuji, feature flag, dan rilis yang aman.',
  summary:
    'Metadata Cargo, rustdoc dan doc-test, semantic versioning, feature flag, CI fmt/clippy/test, serta cargo publish dan yank.',
  minutes: 32,
  level: 'Veteran',
  goals: [
    'Melengkapi metadata crate sehingga lolos `cargo publish --dry-run`.',
    'Menulis dokumentasi yang sekaligus menjadi test lewat doc-test.',
    'Memilih nomor versi yang benar sesuai semantic versioning.',
    'Menyiapkan CI yang menjalankan fmt, clippy, test, dan memeriksa MSRV.',
  ],
  blocks: [
    {
      kind: 'p',
      text: 'Crate yang dipakai orang lain dinilai dari tiga hal: apakah dokumentasinya jelas, apakah versinya bisa dipercaya, dan apakah perubahannya tidak merusak kode pemakai. Semuanya bisa diperiksa otomatis sebelum rilis.',
    },
    { kind: 'h', text: 'Metadata crate yang lengkap' },
    {
      kind: 'code',
      lang: 'toml',
      title: 'Cargo.toml',
      code: `[package]
name = "hitung-cepat"
version = "0.1.0"
edition = "2024"
rust-version = "1.85"
description = "Utilitas perhitungan statistik sederhana"
license = "MIT OR Apache-2.0"
repository = "https://github.com/contoh/hitung-cepat"
readme = "README.md"
keywords = ["statistik", "rata-rata", "persentil"]
categories = ["algorithms"]

[dependencies]`,
    },
    {
      kind: 'p',
      text: '`rust-version` adalah MSRV — versi Rust minimum yang didukung. Menuliskannya membuat cargo menolak kompilasi di toolchain lama dengan pesan yang jelas, bukan error sintaks yang membingungkan.',
    },
    { kind: 'h', text: 'Dokumentasi yang sekaligus test' },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/lib.rs',
      code: `//! Utilitas statistik kecil tanpa dependensi.

/// Menghitung rata-rata, atau \`None\` kalau potongannya kosong.
///
/// # Contoh
///
/// \`\`\`
/// use hitung_cepat::rata_rata;
///
/// assert_eq!(rata_rata(&[2.0, 4.0]), Some(3.0));
/// assert_eq!(rata_rata(&[]), None);
/// \`\`\`
pub fn rata_rata(angka: &[f64]) -> Option<f64> {
    if angka.is_empty() {
        return None;
    }
    Some(angka.iter().sum::<f64>() / angka.len() as f64)
}

/// Mengembalikan persentil ke-\`p\` (0.0 sampai 100.0) dengan interpolasi linear.
///
/// # Panics
///
/// Panik kalau \`p\` di luar rentang 0.0 sampai 100.0 atau data kosong.
pub fn persentil(angka: &[f64], p: f64) -> f64 {
    assert!((0.0..=100.0).contains(&p), "persentil harus 0..=100");
    assert!(!angka.is_empty(), "data tidak boleh kosong");
    let mut urut = angka.to_vec();
    urut.sort_by(|a, b| a.partial_cmp(b).unwrap());
    let posisi = (p / 100.0) * (urut.len() - 1) as f64;
    let bawah = posisi.floor() as usize;
    let atas = posisi.ceil() as usize;
    let bobot = posisi - bawah as f64;
    urut[bawah] * (1.0 - bobot) + urut[atas] * bobot
}`,
    },
    {
      kind: 'code',
      lang: 'bash',
      title: 'Terminal',
      code: `cargo test          # menjalankan unit test DAN doc-test
cargo doc --open    # melihat hasil rustdoc`,
      output: 'running 0 tests\ndoc-tests src/lib.rs - rata_rata (line 9) ... ok',
    },
    {
      kind: 'p',
      text: 'Doc-test adalah keunggulan Rust: contoh di dokumentasi benar-benar dikompilasi dan dijalankan. Dokumentasi yang salah akan menggagalkan `cargo test`, jadi tidak mungkin basi diam-diam.',
    },
    { kind: 'h', text: 'Semantic versioning untuk crate' },
    {
      kind: 'table',
      head: ['Perubahan', 'Versi 1.x', 'Versi 0.x'],
      rows: [
        ['Menambah fungsi atau tipe baru', 'minor: 1.2.0 → 1.3.0', 'minor: 0.2.0 → 0.3.0'],
        ['Memperbaiki bug tanpa mengubah API', 'patch: 1.2.0 → 1.2.1', 'patch: 0.2.0 → 0.2.1'],
        ['Mengubah tanda tangan fungsi publik', 'major: 1.2.0 → 2.0.0', 'minor: 0.2.0 → 0.3.0'],
        ['Menghapus fungsi publik', 'major', 'minor'],
      ],
    },
    {
      kind: 'callout',
      tone: 'warn',
      title: 'Perubahan yang diam-diam merusak',
      text: 'Menambah varian baru pada enum publik, menambah field pada struct publik tanpa `#[non_exhaustive]`, dan menaikkan MSRV semuanya bisa merusak kode pemakai. Periksa `cargo public-api` sebelum rilis.',
    },
    { kind: 'h', text: 'Feature flag dan dependensi opsional' },
    {
      kind: 'code',
      lang: 'toml',
      title: 'Cargo.toml',
      code: `[features]
default = []
json = ["dep:serde_json"]
serde = ["dep:serde"]

[dependencies]
serde_json = { version = "1", optional = true }
serde = { version = "1", features = ["derive"], optional = true }`,
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/lib.rs',
      code: `/// Versi JSON hanya dikompilasi kalau fitur \`json\` dinyalakan.
#[cfg(feature = "json")]
pub fn ke_json(angka: &[u32]) -> String {
    serde_json::to_string(angka).expect("serialisasi selalu berhasil untuk Vec<u32>")
}

#[cfg(not(feature = "json"))]
pub fn ke_json(_angka: &[u32]) -> String {
    String::from("fitur json tidak aktif")
}`,
    },
    {
      kind: 'p',
      text: 'Feature flag membuat crate bisa dipakai di proyek yang tidak ingin menambah dependensi. Aturannya: fitur harus aditif — menyalakan fitur tidak boleh mematikan atau mengubah perilaku yang sudah ada.',
    },
    { kind: 'h', text: 'CI sebelum rilis' },
    {
      kind: 'code',
      lang: 'bash',
      title: '.github/workflows/ci.yml',
      code: `name: CI
on: [push, pull_request]
jobs:
  uji:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: dtolnay/rust-toolchain@stable
        with:
          components: rustfmt, clippy
      - run: cargo fmt --all -- --check
      - run: cargo clippy --all-targets -- -D warnings
      - run: cargo test --all-features
      - run: cargo publish --dry-run`,
    },
    {
      kind: 'p',
      text: '`-D warnings` membuat clippy gagal pada peringatan apa pun, jadi gaya kode tidak melenceng pelan-pelan. `cargo publish --dry-run` memeriksa metadata dan isi paket tanpa benar-benar mengunggah.',
    },
    { kind: 'h', text: 'Menerbitkan versi' },
    {
      kind: 'code',
      lang: 'bash',
      title: 'Terminal',
      code: `# 1. naikkan versi sesuai semver
cargo set-version 0.2.0

# 2. periksa isi paket
cargo package --list
cargo publish --dry-run

# 3. terbitkan (butuh token dari crates.io)
cargo login
cargo publish

# 4. membatalkan versi yang rusak (tidak menghapus, hanya menolak instalasi baru)
cargo yank --vers 0.2.0
cargo yank --vers 0.2.0 --undo`,
    },
    {
      kind: 'callout',
      tone: 'info',
      title: 'Versi yang sudah terbit tidak bisa ditarik',
      text: '`cargo yank` hanya mencegah instalasi baru; kode yang sudah diunduh tetap ada. Karena itu uji dengan `--dry-run` dan jalankan CI sebelum menaikkan versi.',
    },
    {
      kind: 'exercise',
      title: 'Latihan 1 — Doc-test yang gagal',
      prompt:
        'Tulis fungsi `pub fn terbesar(angka: &[i32]) -> Option<i32>` beserta doc-test. Sengaja tulis harapan yang salah dulu (`Some(0)`), jalankan `cargo test`, lalu perbaiki sampai lulus.',
      lang: 'rust',
      solution: `/// Mengembalikan nilai terbesar, atau \`None\` kalau kosong.
///
/// \`\`\`
/// use crate_latihan::terbesar;
///
/// assert_eq!(terbesar(&[3, 9, 4]), Some(9));
/// assert_eq!(terbesar(&[]), None);
/// \`\`\`
pub fn terbesar(angka: &[i32]) -> Option<i32> {
    angka.iter().copied().max()
}`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 2 — Pilih nomor versi',
      prompt:
        'Crate `0.4.2` milikmu mendapat tiga perubahan: (a) fungsi `rata_rata` sekarang mengembalikan `Option<f64>`, (b) ditambah fungsi `median`, (c) satu pesan panic diperbaiki. Tentukan versi berikutnya dan jelaskan alasannya.',
      lang: 'text',
      solution: `Jawaban: 0.5.0.

(a) mengubah tanda tangan fungsi publik = breaking change. Di crate 0.x, breaking
    change dinaikkan pada posisi minor, jadi 0.4.x menjadi 0.5.0.
(b) menambah fungsi = fitur baru, sudah tercakup pada kenaikan minor.
(c) perbaikan pesan tanpa mengubah API = patch, tetapi karena (a) sudah menuntut
    minor, seluruh rilis memakai 0.5.0.`,
    },
  ],
  quiz: [
    {
      q: 'Apa yang dilakukan `cargo publish --dry-run`?',
      options: [
        'Memeriksa paketnya tanpa mengunggah',
        'Mengunggah versi percobaan yang hilang sendiri setelah 72 jam',
        'Menjalankan seluruh test di server crates.io',
        'Membuat dokumentasi dan mengirimnya ke docs.rs',
      ],
      answer: 0,
      explain:
        'Dry run memvalidasi nama, versi, lisensi, dan daftar berkas yang akan dipaketkan; tidak ada yang diunggah.',
    },
    {
      q: 'Siapa yang menjalankan doc-test?',
      options: ['`cargo test`', '`cargo doc`', '`cargo fmt`', '`cargo publish`'],
      answer: 0,
      explain:
        'Contoh di dalam komentar `///` dikompilasi dan dijalankan sebagai test oleh `cargo test`.',
    },
    {
      q: 'Pada crate versi `0.x`, perubahan yang memutus kompatibilitas API dinaikkan di posisi mana?',
      options: [
        'Minor: 0.4.2 → 0.5.0',
        'Patch: 0.4.2 → 0.4.3',
        'Major: 0.4.2 → 1.0.0',
        'Bebas, karena 0.x tidak punya aturan',
      ],
      answer: 0,
      explain:
        'Pada 0.x, posisi minor diperlakukan sebagai major; 1.0 baru menetapkan janji kompatibilitas penuh.',
    },
    {
      q: 'Apa aturan penting saat merancang feature flag?',
      options: [
        'Menyalakan feature hanya boleh menambah kemampuan, tidak mengubah yang sudah ada',
        'Setiap feature harus aktif secara bawaan supaya mudah ditemukan',
        'Feature sebaiknya mengganti tanda tangan fungsi, bukan menambah',
        'Dua feature tidak boleh dinyalakan bersamaan oleh pemakai crate',
      ],
      answer: 0,
      explain:
        'Cargo menggabungkan fitur dari semua pemakai, jadi fitur yang saling mematikan akan menghasilkan build tak terduga.',
    },
    {
      q: 'Apa efek `cargo yank --vers 0.2.0`?',
      options: [
        'Proyek baru tidak bisa memilihnya; yang sudah memakai tetap jalan',
        'Menghapus versi itu dari crates.io untuk semua orang',
        'Mengganti isi versi itu dengan versi sebelumnya',
        'Menyembunyikan crate dari pencarian sampai versi berikutnya terbit',
      ],
      answer: 0,
      explain:
        'Yank adalah penanda "jangan pakai untuk resolusi baru"; `Cargo.lock` yang sudah ada tetap berjalan.',
    },
    {
      q: 'Apa itu MSRV?',
      options: [
        'Versi Rust minimum yang didukung crate',
        'Versi terbaru dari crate yang masih didukung pembuatnya',
        'Jumlah test minimum yang harus lolos sebelum terbit',
        'Versi dependency terendah yang tercatat di `Cargo.lock`',
      ],
      answer: 0,
      explain:
        'MSRV memberi tahu pemakai toolchain terendah yang didukung; menaikkannya dianggap breaking change.',
    },
  ],
}
