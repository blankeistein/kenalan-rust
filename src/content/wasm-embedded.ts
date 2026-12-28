import type { Chapter } from './types'

export const chWasmEmbedded: Chapter = {
  number: 21,
  slug: 'wasm-embedded',
  title: 'Rust di WebAssembly dan Perangkat Embedded',
  subtitle: 'Menjalankan Rust di luar desktop: browser, serverless, dan mikrokontroler tanpa sistem operasi.',
  summary:
    'Target wasm32, wasm-bindgen, ekspor fungsi C, #![no_std], panic handler, embedded-hal, dan mengecilkan biner.',
  minutes: 38,
  level: 'Veteran',
  goals: [
    'Mengompilasi crate Rust ke WebAssembly dan memanggilnya dari JavaScript.',
    'Menulis modul `no_std` lengkap dengan panic handler.',
    'Memakai trait `embedded-hal` supaya driver tidak terikat satu papan.',
    'Mengecilkan biner rilis dengan `opt-level`, LTO, dan `panic = "abort"`.',
  ],
  blocks: [
    {
      kind: 'p',
      text: 'WebAssembly dan mikrokontroler punya satu kesamaan: tidak ada sistem operasi di bawahnya. Rust adalah bahasa yang paling siap untuk dua dunia itu karena `std` bisa dilepas dan diganti `core` tanpa kehilangan keamanan memori.',
    },
    { kind: 'h', text: 'Target WebAssembly dan ekspor manual' },
    {
      kind: 'code',
      lang: 'bash',
      title: 'Terminal',
      code: `rustup target add wasm32-unknown-unknown
cargo new --lib tambah && cd tambah

# Cargo.toml
# [lib]
# crate-type = ["cdylib"]

cargo build --target wasm32-unknown-unknown --release`,
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/lib.rs',
      code: `// Ekspor gaya C: tidak butuh wasm-bindgen.
// Sebelum edition 2024 atribut ini ditulis #[no_mangle].
#[unsafe(no_mangle)]
pub extern "C" fn tambah(a: i32, b: i32) -> i32 {
    a + b
}

#[unsafe(no_mangle)]
pub extern "C" fn faktorial(n: u32) -> u64 {
    (1..=n as u64).product()
}`,
    },
    {
      kind: 'code',
      lang: 'javascript',
      title: 'pakai.js',
      code: `const { instance } = await WebAssembly.instantiateStreaming(
  fetch('tambah.wasm'),
  {},
)

console.log(instance.exports.tambah(2, 3)) // 5
console.log(instance.exports.faktorial(5)) // 120`,
    },
    {
      kind: 'p',
      text: 'Ekspor `extern "C"` hanya bisa memakai tipe angka sederhana. Untuk mengirim string, modul harus menulis ke memori linear dan JavaScript membacanya lewat `Uint8Array`. Di situlah `wasm-bindgen` menghemat banyak kode.',
    },
    { kind: 'h', text: 'wasm-bindgen: jembatan tipe Rust dan JavaScript' },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/lib.rs',
      code: `use wasm_bindgen::prelude::*;

#[wasm_bindgen]
pub fn sapa(nama: &str) -> String {
    format!("Halo, {nama}!")
}

#[wasm_bindgen]
pub fn rata_rata(angka: &[f64]) -> f64 {
    if angka.is_empty() {
        return 0.0;
    }
    angka.iter().sum::<f64>() / angka.len() as f64
}`,
    },
    {
      kind: 'code',
      lang: 'bash',
      title: 'Terminal',
      code: `cargo install wasm-pack
wasm-pack build --target web --release`,
      output: 'pkg/contoh.js, pkg/contoh_bg.wasm, pkg/contoh.d.ts',
    },
    {
      kind: 'code',
      lang: 'javascript',
      title: 'site.js',
      code: `import init, { sapa, rata_rata } from './pkg/contoh.js'

await init()
document.querySelector('#salam').textContent = sapa('Rust')
console.log(rata_rata(new Float64Array([1, 2, 3]))) // 2`,
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Pisahkan logika dari DOM',
      text: 'Tulis inti perhitungan sebagai fungsi Rust murni, lalu biarkan JavaScript mengurus DOM. Hasilnya bisa diuji dengan `cargo test` biasa tanpa browser.',
    },
    { kind: 'h', text: 'no_std: Rust tanpa sistem operasi' },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/lib.rs',
      code: `#![no_std]

use core::panic::PanicInfo;

#[panic_handler]
fn panik(_info: &PanicInfo) -> ! {
    loop {}
}

#[unsafe(no_mangle)]
pub extern "C" fn nilai() -> u32 {
    42
}

pub fn jumlah(data: &[u32]) -> u32 {
    data.iter().sum()
}`,
    },
    {
      kind: 'table',
      head: ['Crate', 'Isi', 'Tersedia di no_std?'],
      rows: [
        ['`core`', 'Tipe dasar, iterator, slice, `Option`, `Result`', 'Ya'],
        ['`alloc`', '`Vec`, `String`, `Box`, `Rc` (butuh allocator)', 'Ya, dengan allocator'],
        ['`std`', 'File, jaringan, thread, waktu sistem', 'Tidak'],
      ],
    },
    {
      kind: 'p',
      text: 'Tanpa `std` kamu kehilangan alokasi heap secara otomatis, IO, dan thread. `panic_handler` wajib ditulis sendiri karena `std` yang biasanya menyediakannya sudah tidak ada. Untuk `Vec`, tambahkan `extern crate alloc;` dan sediakan `#[global_allocator]`.',
    },
    { kind: 'h', text: 'Embedded: driver yang tidak terikat papan' },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/lib.rs',
      code: `use embedded_hal::digital::OutputPin;

/// Menyalakan lalu mematikan pin satu kali.
/// Bekerja untuk pin apa pun yang mengimplementasikan OutputPin.
pub fn kedip<P>(pin: &mut P) -> Result<(), P::Error>
where
    P: OutputPin,
{
    pin.set_high()?;
    pin.set_low()?;
    Ok(())
}

pub fn nyala_selamanya<P: OutputPin>(pin: &mut P) -> Result<(), P::Error> {
    pin.set_high()
}`,
    },
    {
      kind: 'code',
      lang: 'toml',
      title: 'Cargo.toml',
      code: `[dependencies]
embedded-hal = "1.0"

[profile.release]
opt-level = "z"
lto = true
codegen-units = 1
panic = "abort"`,
    },
    {
      kind: 'p',
      text: 'Kunci ekosistem embedded Rust adalah trait `embedded-hal`: kode driver menulis terhadap trait, dan crate pendukung papan menyediakan implementasinya. Driver yang sama jalan di STM32, nRF, ESP32, dan Raspberry Pi Pico tanpa perubahan.',
    },
    {
      kind: 'callout',
      tone: 'warn',
      title: 'Kalau salah: biner kebesaran',
      text: 'Lupa `opt-level = "z"`, LTO, dan `panic = "abort"` membuat biner wasm membengkak dari ratusan kilobyte menjadi beberapa megabyte, karena kode panic dan format pesan ikut terbawa.',
    },
    {
      kind: 'exercise',
      title: 'Latihan 1 — Fungsi wasm murni',
      prompt:
        'Tulis fungsi `pub fn cek_palindrom(teks: &str) -> bool` yang mengabaikan huruf besar/kecil dan spasi. Kompilasi ke wasm dengan `wasm-pack`, lalu panggil dari halaman HTML sederhana.',
      lang: 'rust',
      solution: `use wasm_bindgen::prelude::*;

#[wasm_bindgen]
pub fn cek_palindrom(teks: &str) -> bool {
    let bersih: Vec<char> = teks
        .chars()
        .filter(|c| c.is_alphanumeric())
        .flat_map(|c| c.to_lowercase())
        .collect();
    bersih.iter().eq(bersih.iter().rev())
}`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 2 — Driver tanpa papan',
      prompt:
        'Buat fungsi `pub fn pola_kedip<P: OutputPin>(pin: &mut P, kali: u8) -> Result<(), P::Error>` yang menyalakan dan mematikan pin sebanyak `kali`. Jelaskan kenapa fungsi ini bisa dipakai di papan apa pun.',
      lang: 'rust',
      solution: `use embedded_hal::digital::OutputPin;

pub fn pola_kedip<P: OutputPin>(pin: &mut P, kali: u8) -> Result<(), P::Error> {
    for _ in 0..kali {
        pin.set_high()?;
        pin.set_low()?;
    }
    Ok(())
}

// Dipakai di papan mana pun yang menyediakan tipe pin dengan impl OutputPin,
// karena fungsi ini hanya bergantung pada trait, bukan pada tipe pin konkret.`,
    },
  ],
  quiz: [
    {
      q: 'Kenapa target `wasm32-unknown-unknown` cocok untuk browser?',
      options: [
        'Karena tidak mengandalkan sistem operasi apa pun',
        'Karena menyertakan sistem berkas virtual yang disediakan browser',
        'Karena menghasilkan JavaScript yang bisa dibaca semua browser',
        'Karena sudah menyertakan akses ke DOM lewat pustaka standar',
      ],
      answer: 0,
      explain:
        '`unknown-unknown` berarti tanpa vendor dan tanpa OS; modul yang dihasilkan hanya berisi instruksi WebAssembly.',
    },
    {
      q: 'Apa yang ditangani `wasm-bindgen`?',
      options: [
        'Menjembatani tipe Rust seperti `String` dengan JavaScript',
        'Mengompilasi kode Rust menjadi JavaScript biasa',
        'Mengunduh dan menyimpan berkas `.wasm` di cache browser',
        'Menjalankan modul wasm di server tanpa browser',
      ],
      answer: 0,
      explain:
        '`wasm-bindgen` membuat kode glue dan tipe `.d.ts` sehingga string dan slice bisa lewat batas Rust–JavaScript.',
    },
    {
      q: 'Apa yang hilang saat memakai `#![no_std]`?',
      options: [
        'Berkas, jaringan, thread, dan waktu sistem',
        'Tipe `Option` dan `Result`, karena keduanya ada di `std`',
        'Pemeriksaan ownership, karena tidak ada sistem operasi',
        'Semua trait bawaan seperti `Iterator` dan `Clone`',
      ],
      answer: 0,
      explain:
        '`core` tetap ada (tipe dasar, iterator, slice); `std` yang menyediakan IO dan thread tidak tersedia.',
    },
    {
      q: 'Kenapa `panic_handler` wajib ditulis pada crate `no_std`?',
      options: [
        'Karena biasanya `std` yang menyediakannya, dan di sini `std` tidak ada',
        'Karena linker membutuhkannya untuk menentukan alamat awal program',
        'Karena `core` tidak mengenal tipe `Result`',
        'Karena panic dilarang sepenuhnya di perangkat embedded',
      ],
      answer: 0,
      explain:
        'Tanpa `std`, tidak ada yang menyediakan fungsi penanganan panic, jadi compiler menuntut definisi sendiri.',
    },
    {
      q: 'Apa manfaat trait `embedded-hal`?',
      options: [
        'Driver ditulis terhadap trait, jadi satu driver bisa dipakai di banyak papan',
        'Firmware yang sama bisa berjalan tanpa dikompilasi ulang',
        'Akses register tidak lagi membutuhkan kode `unsafe` di mana pun',
        'Papan apa pun langsung mendapat sistem operasi kecil',
      ],
      answer: 0,
      explain:
        'Driver bergantung pada trait `OutputPin`, `SpiBus`, dan sejenisnya; crate pendukung papan menyediakan implementasinya.',
    },
    {
      q: 'Kombinasi apa yang paling mengecilkan biner rilis Rust?',
      options: [
        '`opt-level = "z"`, `lto = true`, `codegen-units = 1`, `panic = "abort"`',
        '`opt-level = 3`, `debug = true`, `codegen-units = 16`, `panic = "unwind"`',
        '`opt-level = 0`, `strip = false`, `incremental = true`',
        '`opt-level = 2`, `overflow-checks = true`, `lto = false`, `debug = 1`',
      ],
      answer: 0,
      explain:
        'Optimasi ukuran, LTO penuh, satu unit kode, dan abort tanpa unwinding membuang kode yang tidak terpakai.',
    },
  ],
}
