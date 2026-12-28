import type { Chapter } from './types'

export const ch07: Chapter = {
  number: 7,
  slug: 'error-handling',
  title: 'Penanganan Error: Result dan Operator ?',
  subtitle: 'Membedakan error yang bisa dipulihkan dari bug, lalu menyebarkannya dengan rapi.',
  summary: 'panic vs Result, unwrap/expect, operator `?`, error kustom dengan From, dan Box<dyn Error>.',
  minutes: 30,
  level: 'Menengah',
  goals: [
    'Memutuskan kapan memakai `panic!` dan kapan mengembalikan `Result`.',
    'Menyebarkan error dengan `?` tanpa kehilangan informasi.',
    'Membuat tipe error sendiri yang mengimplementasikan `Display` dan `Error`.',
    'Memilih antara error enum kustom, `Box<dyn Error>`, `anyhow`, dan `thiserror`.',
  ],
  blocks: [
    {
      kind: 'p',
      text: 'Rust membagi kegagalan menjadi dua: **panic** (bug atau kondisi mustahil dipulihkan) dan **Result** (kegagalan yang wajar terjadi dan harus ditangani, misalnya file tidak ditemukan atau input tidak valid).',
    },
    {
      kind: 'table',
      head: ['Situasi', 'Pilihan'],
      rows: [
        ['File tidak ada, input salah, jaringan putus', '`Result<T, E>`'],
        ['Indeks di luar batas pada kode yang jelas salah', '`panic!`'],
        ['Pelanggaran invariant internal (mustahil)', '`panic!` / `unreachable!`'],
        ['Library publik', 'Selalu `Result`, jangan memaksa panic pada pemanggil'],
      ],
    },
    { kind: 'h', text: 'panic!' },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn bagi(a: i32, b: i32) -> i32 {
    if b == 0 {
        panic!("pembagi tidak boleh nol, dapat {a}/{b}");
    }
    a / b
}

fn main() {
    println!("{}", bagi(10, 2));
    println!("{}", bagi(1, 0));
}`,
      output: `5
thread 'main' panicked at src/main.rs:3:9:
pembagi tidak boleh nol, dapat 1/0
note: run with \`RUST_BACKTRACE=1\` environment variable to display a backtrace`,
    },
    {
      kind: 'callout',
      tone: 'info',
      title: 'Backtrace',
      text: 'Jalankan `RUST_BACKTRACE=1 cargo run` untuk melihat jejak pemanggilan. Gunakan `RUST_BACKTRACE=full` bila simbol terlalu sedikit.',
    },
    { kind: 'h', text: 'Result' },
    {
      kind: 'p',
      text: '`Result<T, E>` adalah enum dengan dua varian: `Ok(T)` bila berhasil, `Err(E)` bila gagal. Tidak ada exception: error adalah nilai biasa yang harus ditangani.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use std::num::ParseIntError;

fn ke_angka(teks: &str) -> Result<i32, ParseIntError> {
    teks.trim().parse::<i32>()
}

fn main() {
    match ke_angka("42") {
        Ok(n) => println!("berhasil: {n}"),
        Err(e) => println!("gagal: {e}"),
    }

    match ke_angka("empat") {
        Ok(n) => println!("berhasil: {n}"),
        Err(e) => println!("gagal: {e}"),
    }
}`,
      output: `berhasil: 42
gagal: invalid digit found in string`,
    },
    {
      kind: 'p',
      text: '`unwrap()` mengambil nilai `Ok` dan panic bila `Err`. `expect()` sama tetapi dengan pesan sendiri. Keduanya hanya untuk prototipe, test, atau saat kamu **yakin** error tidak mungkin terjadi.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    let a: i32 = "10".parse().expect("konstanta harus valid");
    println!("a = {a}");

    // Ini akan panic dengan pesan kita:
    // let b: i32 = "x".parse().expect("input pengguna harus angka");
}`,
      output: `a = 10`,
    },
    { kind: 'h', text: 'Operator `?`' },
    {
      kind: 'p',
      text: '`?` menyebarkan error ke pemanggil. Jika nilainya `Ok(v)`, ekspresi menghasilkan `v`; jika `Err(e)`, fungsi langsung mengembalikan `Err(e.into())` — perhatikan `.into()`: konversi tipe error lewat trait `From` terjadi otomatis.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use std::fs;

fn hitung_baris(path: &str) -> Result<usize, std::io::Error> {
    let isi = fs::read_to_string(path)?; // ? menyebarkan io::Error
    Ok(isi.lines().count())
}

fn main() {
    match hitung_baris("puisi.txt") {
        Ok(n) => println!("isi file: {n} baris"),
        Err(e) => eprintln!("gagal membaca: {e}"),
    }
}`,
      output: `gagal membaca: No such file or directory (os error 2)`,
    },
    {
      kind: 'p',
      text: 'Hanya bisa dipakai di fungsi yang mengembalikan `Result`, `Option`, atau tipe lain yang mengimplementasikan `FromResidual`.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: '`?` juga bekerja pada Option',
      text: 'Di dalam fungsi yang mengembalikan `Option<T>`, `?` akan mengembalikan `None` bila nilainya `None`.',
    },
    { kind: 'h', text: 'main yang mengembalikan Result' },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use std::fs;

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let isi = fs::read_to_string("Cargo.toml")?;
    let jumlah = isi.lines().count();
    println!("Cargo.toml punya {jumlah} baris");
    Ok(())
}`,
      output: `Cargo.toml punya 6 baris`,
    },
    {
      kind: 'p',
      text: 'Jika `main` mengembalikan `Err`, program mencetak error lewat `Debug` dan keluar dengan status 1. Ini pola cepat untuk aplikasi kecil, tetapi pesan `Debug` kurang ramah pengguna.',
    },
    { kind: 'h', text: 'Error kustom' },
    {
      kind: 'p',
      text: 'Untuk domain aplikasi, buat enum error sendiri. Implementasikan `Display` dan `std::error::Error`, lalu tambahkan `From` agar `?` bisa mengonversi error library menjadi error milikmu.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use std::fmt;
use std::num::ParseIntError;

#[derive(Debug)]
enum GalatConfig {
    Kosong,
    BukanAngka(ParseIntError),
}

impl fmt::Display for GalatConfig {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            GalatConfig::Kosong => write!(f, "nilai konfigurasi tidak boleh kosong"),
            GalatConfig::BukanAngka(e) => write!(f, "nilai bukan angka: {e}"),
        }
    }
}

impl std::error::Error for GalatConfig {
    fn source(&self) -> Option<&(dyn std::error::Error + 'static)> {
        match self {
            GalatConfig::BukanAngka(e) => Some(e),
            GalatConfig::Kosong => None,
        }
    }
}

// ? pada parse::<u16>() otomatis mengonversi lewat impl ini
impl From<ParseIntError> for GalatConfig {
    fn from(e: ParseIntError) -> Self {
        GalatConfig::BukanAngka(e)
    }
}

fn baca_port(teks: &str) -> Result<u16, GalatConfig> {
    if teks.trim().is_empty() {
        return Err(GalatConfig::Kosong);
    }
    let port = teks.trim().parse::<u16>()?;
    Ok(port)
}

fn main() {
    for input in ["8080", "  ", "abc"] {
        match baca_port(input) {
            Ok(p) => println!("port = {p}"),
            Err(e) => println!("error: {e}"),
        }
    }
}`,
      output: `port = 8080
error: nilai konfigurasi tidak boleh kosong
error: nilai bukan angka: invalid digit found in string`,
    },
    {
      kind: 'table',
      head: ['Kebutuhan', 'Pilihan idiomatis'],
      rows: [
        ['Aplikasi kecil / skrip', '`Box<dyn Error>` atau `anyhow::Result`'],
        ['Konteks tambahan pada error', '`anyhow::Context` / `.map_err()`'],
        ['Library yang dipakai orang lain', 'Enum error kustom + `thiserror`'],
        ['Butuh mencocokkan jenis error', 'Enum error dengan varian spesifik'],
      ],
    },
    {
      kind: 'code',
      lang: 'toml',
      title: 'Cargo.toml',
      code: `[dependencies]
anyhow = "1"
thiserror = "2"`,
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs (contoh dengan thiserror)',
      code: `use thiserror::Error;

#[derive(Error, Debug)]
enum GalatApi {
    #[error("koneksi gagal: {0}")]
    Jaringan(String),
    #[error("respons tidak valid, kode {kode}")]
    Status { kode: u16 },
}

fn panggil(kode: u16) -> Result<(), GalatApi> {
    if kode == 200 {
        Ok(())
    } else {
        Err(GalatApi::Status { kode })
    }
}`,
    },
    {
      kind: 'p',
      text: '`thiserror` menghasilkan implementasi `Display` dan `Error` dari atribut, sedangkan `anyhow` memberi tipe error universal dengan konteks untuk aplikasi. Keduanya bukan bagian dari std, jadi tambahkan ke `[dependencies]`.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs (contoh anyhow)',
      code: `use anyhow::{Context, Result};

fn baca_nama() -> Result<String> {
    let isi = std::fs::read_to_string("nama.txt")
        .context("gagal membaca nama.txt")?;
    Ok(isi.trim().to_string())
}`,
    },
    {
      kind: 'callout',
      tone: 'warn',
      title: 'Jangan telan error',
      text: '`let _ = hasil;` atau `unwrap_or_default()` tanpa alasan menghilangkan informasi untuk debugging. Minimal catat error lewat `eprintln!` atau `tracing::warn!`.',
    },
    {
      kind: 'exercise',
      title: 'Latihan 1 — Validasi rentang',
      prompt:
        'Tulis `fn parse_umur(teks: &str) -> Result<u8, String>` yang mengembalikan error berisi pesan bila input kosong, bukan angka, atau di luar 1..=120. Gunakan `?` dan `map_err` secukupnya, lalu cetak hasil untuk input "30", "0", dan "abc".',
      lang: 'rust',
      solution: `fn parse_umur(teks: &str) -> Result<u8, String> {
    if teks.trim().is_empty() {
        return Err(String::from("umur tidak boleh kosong"));
    }
    let umur: u8 = teks
        .trim()
        .parse()
        .map_err(|e| format!("bukan angka: {e}"))?;
    if !(1..=120).contains(&umur) {
        return Err(format!("umur {umur} di luar rentang 1-120"));
    }
    Ok(umur)
}

fn main() {
    for input in ["30", "0", "abc"] {
        match parse_umur(input) {
            Ok(u) => println!("umur {u} valid"),
            Err(e) => println!("gagal: {e}"),
        }
    }
}`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 2 — Error sendiri dengan ?',
      prompt:
        'Buat enum `GalatHitung { BagiNol, BukanAngka }`, implementasikan `From<ParseIntError>` untuknya, lalu tulis `fn bagi(a: &str, b: &str) -> Result<i32, GalatHitung>` memakai operator `?`.',
      lang: 'rust',
      solution: `use std::num::ParseIntError;

#[derive(Debug)]
enum GalatHitung {
    BagiNol,
    BukanAngka(ParseIntError),
}

impl From<ParseIntError> for GalatHitung {
    fn from(e: ParseIntError) -> Self {
        GalatHitung::BukanAngka(e)
    }
}

fn bagi(a: &str, b: &str) -> Result<i32, GalatHitung> {
    let a: i32 = a.parse()?;
    let b: i32 = b.parse()?;
    if b == 0 {
        return Err(GalatHitung::BagiNol);
    }
    Ok(a / b)
}

fn main() {
    println!("{:?}", bagi("10", "2"));
    println!("{:?}", bagi("10", "0"));
}`,
    },
  ],
  quiz: [
    {
      q: 'Apa yang dilakukan `?` pada `Err(e)`?',
      options: [
        'Menghentikan program dengan panic dan mencetak `e`',
        'Keluar dari fungsi itu lebih awal dengan mengembalikan `Err(e.into())`',
        'Mengabaikan `e` dan memakai nilai bawaan dari tipenya',
        'Mencoba ulang operasinya satu kali sebelum menyerah',
      ],
      answer: 1,
      explain:
        '`?` menyebarkan error ke pemanggil, sekaligus mengonversinya lewat `From` bila tipe error berbeda.',
    },
    {
      q: 'Kapan `panic!` lebih tepat daripada `Result`?',
      options: [
        'Saat berkas konfigurasi milik pengguna tidak ditemukan',
        'Saat pengguna mengetik angka dengan format yang salah',
        'Saat kondisi yang seharusnya mustahil ternyata terjadi',
        'Saat server yang dihubungi tidak menjawab tepat waktu',
      ],
      answer: 2,
      explain:
        'Panic untuk bug atau kondisi mustahil. Kegagalan yang wajar dialami pengguna sebaiknya dikembalikan sebagai `Result`.',
    },
    {
      q: 'Apa beda `unwrap()` dan `expect()`?',
      options: [
        '`unwrap` mengembalikan nilai bawaan, `expect` panic',
        '`expect` menerima pesan sendiri untuk ditampilkan saat panic',
        '`expect` mengembalikan `Result`, `unwrap` mengembalikan nilainya',
        '`unwrap` untuk `Option`, `expect` untuk `Result`',
      ],
      answer: 1,
      explain:
        'Keduanya panic pada `Err`, tetapi `expect("pesan")` menyertakan pesan kontekstual yang memudahkan debugging.',
    },
    {
      q: 'Kenapa `?` di fungsi `fn f() -> i32` tidak bisa dikompilasi?',
      options: [
        'Karena `?` hanya boleh dipakai di dalam fungsi `main`',
        'Karena tipe kembaliannya `i32`, yang tidak bisa membawa error ke pemanggil',
        'Karena `i32` harus dibungkus `Box` dulu sebelum memakai `?`',
        'Karena `?` hanya bekerja pada fungsi yang ditandai `async`',
      ],
      answer: 1,
      explain:
        '`?` membutuhkan tipe residual: fungsi harus mengembalikan `Result` atau `Option` agar `Err`/`None` bisa diteruskan.',
    },
    {
      q: 'Apa yang dilakukan operator `?` pada fungsi yang mengembalikan `Result<T, E>`?',
      options: [
        'Meneruskan nilai `Ok`, atau keluar lebih awal membawa `Err`',
        'Mengubah `Err(e)` menjadi `None`, lalu melanjutkan fungsi',
        'Mencetak `e` ke stderr, lalu mengembalikan nilai bawaan `T`',
        'Menunda error sampai akhir fungsi supaya bisa ditangani sekaligus',
      ],
      answer: 0,
      explain:
        '`?` adalah penyederhanaan `match`: error diteruskan ke pemanggil, nilai sukses dipakai lanjut.',
    },
    {
      q: 'Kapan `panic!` bisa diterima?',
      options: [
        'Saat ada bug yang tidak bisa dipulihkan program',
        'Saat berkas yang diminta pengguna tidak ada di disk',
        'Saat input pengguna gagal divalidasi dan harus diulang',
        'Saat koneksi jaringan terputus di tengah pengiriman data',
      ],
      answer: 0,
      explain:
        'Kegagalan yang bisa diharapkan (IO, input) ditangani dengan `Result`; panic untuk pelanggaran kontrak.',
    },
  ],
}
