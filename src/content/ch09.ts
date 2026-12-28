import type { Chapter } from './types'

export const ch09: Chapter = {
  number: 9,
  slug: 'modul-cargo',
  title: 'Modul, Paket, dan Cargo',
  subtitle: 'Menyusun kode yang tumbuh besar: visibilitas, struktur file, dependency, dan workspace.',
  summary: 'mod & pub, use, tata letak file, Cargo.toml, features, cargo add, dan workspace.',
  minutes: 26,
  level: 'Menengah',
  goals: [
    'Membagi kode menjadi modul dan mengatur visibilitas dengan `pub`.',
    'Memetakan modul ke struktur file yang benar.',
    'Mengelola dependency, dev-dependency, dan feature di `Cargo.toml`.',
    'Mengatur beberapa crate dalam satu workspace.',
  ],
  blocks: [
    {
      kind: 'p',
      text: 'Modul adalah sistem namespace Rust. Secara default semua item (fungsi, struct, modul) bersifat privat; `pub` membuka akses ke induknya. Privasi ini bukan formalitas — ia membatasi bagian kode yang boleh bergantung pada detail internal.',
    },
    { kind: 'h', text: 'Modul dalam satu file' },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `mod geometri {
    pub const PI: f64 = 3.141592653589793;

    pub mod persegi {
        pub fn luas(sisi: f64) -> f64 {
            sisi * sisi
        }
    }

    pub mod lingkaran {
        use super::PI; // naik satu level

        pub fn luas(jari: f64) -> f64 {
            PI * jari * jari
        }
    }

    fn rahasia() {}
}

use geometri::lingkaran;

fn main() {
    println!("persegi = {}", geometri::persegi::luas(3.0));
    println!("lingkaran = {:.2}", lingkaran::luas(2.0));
    println!("PI = {}", geometri::PI);
}`,
      output: `persegi = 9
lingkaran = 12.57
PI = 3.141592653589793`,
    },
    {
      kind: 'ul',
      items: [
        '`crate::` — root crate saat ini.',
        '`super::` — modul induk satu level di atas.',
        '`self::` — modul saat ini (biasanya implisit).',
        '`use ... as ...` — memberi alias, misalnya `use std::collections::HashMap as Map`.',
      ],
    },
    { kind: 'h', text: 'Modul di file terpisah' },
    {
      kind: 'p',
      text: 'Untuk proyek nyata, modul dipecah ke berkas. Ada dua gaya yang setara — pilih satu dan konsisten.',
    },
    {
      kind: 'code',
      lang: 'text',
      title: 'Gaya 1 — berkas sejajar (disarankan)',
      code: `src/
├── main.rs
├── lib.rs
├── geometri.rs        -> mod geometri;
└── geometri/
    ├── persegi.rs     -> mod persegi; (di dalam geometri.rs)
    └── lingkaran.rs`,
    },
    {
      kind: 'code',
      lang: 'text',
      title: 'Gaya 2 — mod.rs (gaya lama)',
      code: `src/
├── main.rs
└── geometri/
    ├── mod.rs         -> isi mod geometri
    ├── persegi.rs
    └── lingkaran.rs`,
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `mod geometri;

use geometri::{lingkaran, persegi};

fn main() {
    println!("{}", persegi::luas(4.0));
    println!("{:.2}", lingkaran::luas(1.0));
}`,
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/geometri.rs',
      code: `pub mod lingkaran;
pub mod persegi;

pub const PI: f64 = std::f64::consts::PI;`,
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/geometri/persegi.rs',
      code: `pub fn luas(sisi: f64) -> f64 {
    sisi * sisi
}`,
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/geometri/lingkaran.rs',
      code: `use super::PI;

pub fn luas(jari: f64) -> f64 {
    PI * jari * jari
}`,
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Struct publik dan field privat',
      text: '`pub struct Pengguna { pub nama: String, umur: u8 }` membuat tipe dapat dipakai tetapi `umur` hanya bisa diubah di dalam modulnya. Ini cara menjaga invariant lewat method.',
    },
    { kind: 'h', text: 'Library dan binary dalam satu paket' },
    {
      kind: 'p',
      text: 'Paket cargo boleh punya `src/lib.rs` dan `src/main.rs` sekaligus. Binary tidak bisa diimpor, jadi logika sebaiknya ditaruh di library dan `main.rs` hanya memanggilnya. Ini juga membuat integration test bisa mengimpor kode tersebut.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/lib.rs',
      code: `//! Kumpulan utilitas teks.

/// Mengubah kalimat menjadi Title Case sederhana.
pub fn title_case(teks: &str) -> String {
    teks.split_whitespace()
        .map(|k| {
            let mut c = k.chars();
            match c.next() {
                Some(awal) => awal.to_uppercase().collect::<String>() + c.as_str(),
                None => String::new(),
            }
        })
        .collect::<Vec<_>>()
        .join(" ")
}`,
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use teks_util::title_case; // nama crate = nama paket

fn main() {
    println!("{}", title_case("belajar rust dari nol"));
}`,
      output: `Belajar Rust Dari Nol`,
    },
    { kind: 'h', text: 'Cargo.toml' },
    {
      kind: 'code',
      lang: 'toml',
      title: 'Cargo.toml',
      code: `[package]
name = "teks-util"
version = "0.1.0"
edition = "2024"
rust-version = "1.85"

[dependencies]
serde = { version = "1", features = ["derive"] }
clap = "4.5"

[dev-dependencies]
pretty_assertions = "1"

[profile.release]
opt-level = 3
lto = "thin"`,
    },
    {
      kind: 'ul',
      items: [
        '`[dependencies]` — dipakai kode produksi.',
        '`[dev-dependencies]` — hanya untuk test, benchmark, dan contoh.',
        '`[features]` — fitur opsional yang bisa dinyalakan pemakai crate.',
        '`[profile.release]` — pengaturan optimasi; `lto = "thin"` sering memberi kecepatan ekstra.',
        '`version = "1"` berarti `>=1.0.0, <2.0.0`; Cargo.lock mengunci versi persisnya.',
      ],
    },
    {
      kind: 'code',
      lang: 'bash',
      title: 'Terminal',
      code: `cargo add serde --features derive
cargo add tokio --features rt-multi-thread,macros --dev
cargo update
cargo tree`,
      output: `    Updating crates.io index
      Adding serde v1.0.217 to dependencies
             Features:
             + derive`,
    },
    {
      kind: 'p',
      text: '`Cargo.lock` disimpan untuk binary/aplikasi agar build reproduksibel, dan biasanya diabaikan untuk library yang dipublikasikan (pemakai menentukan versinya sendiri).',
    },
    { kind: 'h', text: 'Feature' },
    {
      kind: 'code',
      lang: 'toml',
      title: 'Cargo.toml',
      code: `[features]
default = []
json = ["dep:serde_json"]
full = ["json"]`,
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/lib.rs',
      code: `#[cfg(feature = "json")]
pub fn ke_json<T: serde::Serialize>(nilai: &T) -> String {
    serde_json::to_string(nilai).unwrap_or_default()
}

#[cfg(not(feature = "json"))]
pub fn ke_json(_: &()) -> String {
    String::from("{}")
}`,
    },
    { kind: 'h', text: 'Workspace' },
    {
      kind: 'p',
      text: 'Ketika proyek terdiri dari beberapa crate yang berbagi lockfile dan target directory, gunakan workspace.',
    },
    {
      kind: 'code',
      lang: 'toml',
      title: 'Cargo.toml (root workspace)',
      code: `[workspace]
members = ["core", "cli", "server"]
resolver = "2"

[workspace.dependencies]
serde = { version = "1", features = ["derive"] }`,
    },
    {
      kind: 'code',
      lang: 'toml',
      title: 'cli/Cargo.toml',
      code: `[package]
name = "cli"
version = "0.1.0"
edition = "2024"

[dependencies]
core = { path = "../core" }
serde = { workspace = true }`,
    },
    {
      kind: 'p',
      text: 'Dari root, `cargo build` membangun semua anggota, `cargo test -p core` menguji satu crate, dan `cargo run -p cli` menjalankan binary tertentu.',
    },
    {
      kind: 'p',
      text: 'Dokumentasi API dihasilkan dari komentar `///` dan `//!`. Tidak perlu alat tambahan.',
    },
    {
      kind: 'code',
      lang: 'bash',
      title: 'Terminal',
      code: `cargo doc --open
cargo doc --no-deps`,
      output: ` Documenting teks-util v0.1.0 (/home/kamu/teks-util)
    Finished \`dev\` profile [unoptimized + debuginfo] target(s) in 1.02s
   Generated /home/kamu/teks-util/target/doc/teks_util/index.html`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 1 — Pisahkan modul',
      prompt:
        'Buat proyek `kasir`. Pindahkan dua fungsi ke modul terpisah: `src/harga.rs` berisi `pub fn total(harga: &[u32]) -> u32` dan `src/pajak.rs` berisi `pub fn dengan_ppn(nilai: u32) -> u32` (PPN 11%). Dari `main.rs`, deklarasikan kedua modul, impor fungsinya, dan cetak total setelah pajak untuk `[10_000, 25_000, 7_500]`.',
      lang: 'rust',
      solution: `// src/main.rs
mod harga;
mod pajak;

use harga::total;
use pajak::dengan_ppn;

fn main() {
    let daftar = [10_000, 25_000, 7_500];
    let subtotal = total(&daftar);
    println!("subtotal = {subtotal}");
    println!("setelah PPN = {}", dengan_ppn(subtotal));
}

// src/harga.rs
// pub fn total(harga: &[u32]) -> u32 {
//     harga.iter().sum()
// }

// src/pajak.rs
// pub fn dengan_ppn(nilai: u32) -> u32 {
//     nilai + nilai * 11 / 100
// }`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 2 — Modul bersarang',
      prompt:
        'Buat berkas `src/bentuk.rs` berisi `pub mod persegi` dengan fungsi `pub fn luas(sisi: f64) -> f64`, lalu panggil dari `main.rs` lewat `mod bentuk;`.',
      lang: 'rust',
      solution: `// src/bentuk.rs
pub mod persegi {
    pub fn luas(sisi: f64) -> f64 {
        sisi * sisi
    }
}

// src/main.rs
mod bentuk;

fn main() {
    println!("{:.2}", bentuk::persegi::luas(3.0));
}`,
    },
  ],
  quiz: [
    {
      q: 'Apa yang terjadi jika item modul tidak diberi `pub`?',
      options: [
        'Item tetap terlihat di seluruh crate, tetapi tidak dari crate lain',
        'Item hanya terlihat dari modul itu dan turunannya',
        'Item hanya terlihat di dalam berkas yang sama',
        'Compiler menolak karena visibilitas wajib ditulis',
      ],
      answer: 1,
      explain:
        'Visibilitas default bersifat privat pada level modul. Item privat bisa dipakai di modul itu beserta anak-anaknya, tidak dari luar.',
    },
    {
      q: 'Untuk `src/geometri/lingkaran.rs`, cara mengakses konstanta di `src/geometri.rs` adalah...',
      options: ['`crate::PI`', '`super::PI`', '`self::PI`', '`lingkaran::PI`'],
      answer: 1,
      explain:
        '`super` menunjuk modul induk. Berkas `lingkaran.rs` adalah anak dari modul `geometri`, sehingga `super::PI` tepat.',
    },
    {
      q: 'Di mana menaruh dependency yang hanya dipakai untuk test?',
      options: [
        '`[dependencies]` dengan `optional = true`',
        '`[dev-dependencies]`',
        '`[build-dependencies]`',
        '`[profile.test.dependencies]`',
      ],
      answer: 1,
      explain:
        '`[dev-dependencies]` tidak ikut dikompilasi untuk build produksi dan tersedia untuk test, benchmark, dan examples.',
    },
    {
      q: 'Apa fungsi `Cargo.lock`?',
      options: [
        'Mengunci `Cargo.toml` agar tidak diubah orang lain',
        'Mencatat versi persis tiap dependency supaya build bisa diulang',
        'Menyimpan hasil kompilasi supaya build berikutnya lebih cepat',
        'Mendaftar versi minimum yang dibutuhkan setiap dependency',
      ],
      answer: 1,
      explain:
        'Lockfile mengunci resolusi dependency. Untuk aplikasi, commit Cargo.lock agar setiap orang membangun versi yang sama.',
    },
    {
      q: 'Apa perbedaan crate dan modul?',
      options: [
        'Crate adalah unit kompilasi, modul membagi isi di dalamnya',
        'Crate berisi banyak paket, sedangkan modul berisi banyak crate',
        'Crate selalu berupa pustaka, sedangkan modul selalu berupa program',
        'Crate ditulis di `Cargo.toml`, modul ditulis di `Cargo.lock`',
      ],
      answer: 0,
      explain:
        'Satu crate dikompilasi menjadi satu biner/pustaka; modul hanya mengelompokkan item di dalam crate itu.',
    },
    {
      q: 'Apa fungsi `pub` pada `pub fn hitung()`?',
      options: [
        'Membuat fungsi bisa dipakai dari luar modul tempat ia ditulis',
        'Membuat fungsi bisa dipanggil tanpa mengimpor modulnya',
        'Membuat fungsi ikut tersalin ke dokumentasi, tanpa mengubah akses',
        'Membuat fungsi bisa ditimpa oleh crate yang memakainya',
      ],
      answer: 0,
      explain:
        'Tanpa `pub`, item hanya terlihat di dalam modulnya sendiri (private secara default).',
    },
  ],
}
