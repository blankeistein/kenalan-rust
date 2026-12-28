import type { Chapter } from './types'

const pagar = '```'

export const chTooling: Chapter = {
  number: 18,
  slug: 'tooling',
  title: 'Tooling: fmt, clippy, doc, & Rilis',
  subtitle: 'Alat bengkel Rust: rapi otomatis, peringatan pintar, dokumentasi yang diuji, dan rilis yang aman.',
  summary:
    'cargo fmt dan clippy, dokumentasi dengan doctest, profil build, feature flag, semver, serta persiapan publikasi crate.',
  minutes: 26,
  level: 'Mahir',
  goals: [
    'Memformat kode dan memakai clippy sebagai gerbang kualitas.',
    'Menulis dokumentasi `///` yang sekaligus menjadi pengujian.',
    'Mengatur profil build dan feature flag di `Cargo.toml`.',
    'Menilai perubahan yang memecah kompatibilitas dan menyiapkan rilis crate.',
  ],
  blocks: [
    { kind: 'h', text: 'Kenapa ini penting' },
    {
      kind: 'p',
      text: 'Dua tukang bisa membuat meja yang sama kuatnya, tapi hanya satu yang punya meja kerja rapi dan alat ukur. Di Rust, kerapian bukan soal selera: `cargo fmt` menghapus perdebatan gaya, `clippy` menangkap bug pola umum sebelum dijalankan, dan `cargo doc` membuat dokumentasi yang **diuji** karena contoh di dalamnya dieksekusi.',
    },
    {
      kind: 'p',
      text: 'Semuanya sudah terpasang bersama rustup. Kamu tidak perlu memasang apa pun untuk bab ini.',
    },
    {
      kind: 'table',
      head: ['Perintah', 'Fungsi'],
      rows: [
        ['`cargo fmt`', 'Merapikan format sesuai gaya resmi'],
        ['`cargo fmt --check`', 'Gagal bila ada yang belum rapi (cocok untuk CI)'],
        ['`cargo clippy`', 'Lint tambahan di luar compiler'],
        ['`cargo clippy -- -D warnings`', 'Jadikan peringatan sebagai error'],
        ['`cargo doc --no-deps`', 'Membangun dokumentasi HTML lokal'],
        ['`cargo test`', 'Menjalankan unit test, integration test, dan doctest'],
        ['`cargo build --release`', 'Build teroptimasi'],
        ['`cargo tree`', 'Melihat pohon dependency'],
        ['`cargo package` / `publish --dry-run`', 'Menyiapkan rilis crate'],
      ],
    },
    { kind: 'h', text: 'Format otomatis: berhenti berdebat' },
    {
      kind: 'code',
      lang: 'bash',
      title: 'Terminal',
      code: `cargo fmt
cargo fmt --check`,
      output: `Diff in /home/user/proyek/src/main.rs at line 3:
 fn main() {
-    let x=1+2;
+    let x = 1 + 2;
 }`,
    },
    {
      kind: 'p',
      text: '`--check` tidak mengubah berkas, hanya melaporkan dan memberi kode keluar bukan nol. Di CI, satu baris itu sudah cukup menjaga seluruh tim konsisten. Pengaturan yang disepakati (jarang perlu) diletakkan di `rustfmt.toml`.',
    },
    { kind: 'h', text: 'clippy: rekan yang bawel tapi berguna' },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn tambah(a: i32, b: i32) -> i32 {
    return a + b;
}

fn main() {
    println!("{}", tambah(1, 2));
}`,
    },
    {
      kind: 'code',
      lang: 'bash',
      title: 'cargo clippy',
      code: `cargo clippy -- -D warnings`,
      output: `error: unneeded return statement
 --> src/main.rs:2:5
  |
2 |     return a + b;
  |     ^^^^^^^^^^^^
  |
  = help: remove the return keyword
  = note: -D clippy::needless-return implied by -D warnings

error: could not compile contoh (bin "contoh") due to 1 previous error`,
    },
    {
      kind: 'p',
      text: 'Clippy punya ratusan lint: `needless_range_loop`, `redundant_clone`, `ptr_arg`, `manual_map`, `unwrap_used`, dan sebagainya. Perbaiki yang masuk akal; bila sebuah lint memang salah untuk kasusmu, matikan **lokal** dengan alasan: `#[allow(clippy::cast_possible_truncation)]` dan komentar mengapa.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Jangan langsung mengaktifkan level pedantic',
      text: 'Level `pedantic` dan `nursery` cocok dicoba, tapi jangan dijadikan gerbang CI di hari pertama — ratusan peringatan akan menenggelamkan yang penting. Mulai dari clippy bawaan, lalu tambahkan satu per satu lint yang benar-benar berguna untuk proyekmu.',
    },
    { kind: 'h', text: 'Dokumentasi yang diuji' },
    {
      kind: 'p',
      text: 'Komentar `///` bukan sekadar teks: blok kode berpagar di dalamnya dijalankan oleh `cargo test` sebagai doctest. Dokumentasi yang berbohong akan gagal.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/lib.rs',
      code: `/// Menjumlahkan dua angka.
///
/// # Contoh
///
/// ${pagar}
/// use kalkulator::tambah;
/// assert_eq!(tambah(2, 3), 5);
/// ${pagar}
///
/// # Panics
///
/// Fungsi ini tidak panic.
pub fn tambah(a: i32, b: i32) -> i32 {
    a + b
}`,
    },
    {
      kind: 'code',
      lang: 'bash',
      title: 'cargo test',
      code: `cargo test
cargo doc --no-deps --open`,
      output: `   Doc-tests kalkulator
running 1 test
test src/lib.rs - tambah (line 5) ... ok

test result: ok. 1 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out; finished in 0.31s`,
    },
    {
      kind: 'p',
      text: 'Kebiasaan yang baik: setiap item `pub` punya satu kalimat penjelasan, dan setiap fungsi yang bisa panic atau mengembalikan `Err` menyebutkan kondisinya di bagian `# Panics` atau `# Errors`.',
    },
    { kind: 'h', text: 'Profil build' },
    {
      kind: 'code',
      lang: 'toml',
      title: 'Cargo.toml',
      code: `[package]
name = "kalkulator"
version = "0.1.0"
edition = "2024"
rust-version = "1.85"

[profile.release]
lto = true
codegen-units = 1
strip = true

[profile.dev]
opt-level = 0
debug = true`,
    },
    {
      kind: 'p',
      text: '`lto` dan `codegen-units = 1` membuat binary lebih kecil dan lebih cepat, dengan harga waktu kompilasi lebih lama. `rust-version` mendokumentasikan versi Rust minimum (MSRV); `cargo` akan menolak build di versi lebih lama.',
    },
    { kind: 'h', text: 'Feature flag: fitur opsional' },
    {
      kind: 'code',
      lang: 'toml',
      title: 'Cargo.toml',
      code: `[package]
name = "kalkulator"
version = "0.1.0"
edition = "2024"

[features]
default = []
json = ["dep:serde_json"]

[dependencies]
serde_json = { version = "1", optional = true }`,
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/lib.rs',
      code: `#[cfg(feature = "json")]
pub fn ke_json(nilai: i32) -> String {
    serde_json::json!({ "nilai": nilai }).to_string()
}

pub fn tambah(a: i32, b: i32) -> i32 {
    a + b
}`,
    },
    {
      kind: 'code',
      lang: 'bash',
      title: 'Terminal',
      code: `cargo build
cargo build --features json
cargo build --all-features
cargo build --no-default-features`,
      output: `   Compiling kalkulator v0.1.0 (/home/user/kalkulator)
    Finished dev [unoptimized + debuginfo] target(s) in 0.42s`,
    },
    {
      kind: 'callout',
      tone: 'warn',
      title: 'Feature bersifat aditif',
      text: 'Cargo menggabungkan feature dari semua crate yang memakainya. Karena itu feature tidak boleh **mengubah perilaku** yang sudah ada, hanya menambah kemampuan. Mematikan fitur bawaan lewat feature lain akan menghasilkan build berbeda tergantung siapa yang mengompilasi — sumber bug yang sulit dilacak.',
    },
    { kind: 'h', text: 'Semver: kapan naikkan versi' },
    {
      kind: 'p',
      text: 'Crate publik mengikuti semantic versioning. Untuk versi `1.0.0` ke atas, mengubah tanda tangan publik adalah **breaking** dan wajib menaikkan angka mayor. Selama masih `0.x`, konvensi Cargo menganggap kenaikan angka minor sebagai breaking — itulah alasan banyak crate lama bertahan di `0.11` dan seterusnya.',
    },
    {
      kind: 'table',
      head: ['Perubahan', 'Jenis', 'Versi 1.2.3 menjadi'],
      rows: [
        ['Perbaikan bug internal', 'Patch', '1.2.4'],
        ['Menambah fungsi atau trait impl', 'Minor', '1.3.0'],
        ['Menambah varian enum publik', 'Breaking', '2.0.0'],
        ['Mengubah tanda tangan fungsi', 'Breaking', '2.0.0'],
        ['Menghapus item yang sudah di-deprecate', 'Breaking', '2.0.0'],
        ['Menambah field struct non-`#[non_exhaustive]`', 'Breaking', '2.0.0'],
      ],
    },
    {
      kind: 'p',
      text: '`#[non_exhaustive]` memberi ruang untuk menambah field atau varian tanpa dianggap breaking, karena pemakai crate tidak boleh mencocokkan semuanya.',
    },
    { kind: 'h', text: 'Menyiapkan rilis' },
    {
      kind: 'code',
      lang: 'bash',
      title: 'Terminal',
      code: `cargo package --list
cargo publish --dry-run
cargo publish`,
      output: `   Packaging kalkulator v0.1.0 (/home/user/kalkulator)
   Verifying kalkulator v0.1.0 (/home/user/kalkulator)
   Compiling kalkulator v0.1.0 (/home/user/kalkulator/target/package/kalkulator-0.1.0)
    Finished dev [unoptimized + debuginfo] target(s) in 0.85s
   Packaged 4 files, 1.2KiB (1.0KiB compressed)`,
    },
    {
      kind: 'p',
      text: 'Periksa `cargo package --list` untuk memastikan tidak ada berkas rahasia ikut terbawa. `publish --dry-run` mengompilasi ulang paket dari isi yang akan diunggah, jadi ia menangkap `include`/`exclude` yang salah. Publikasi ke crates.io bersifat permanen: versi yang sudah diunggah tidak bisa ditimpa atau dihapus (hanya bisa di-yank).',
    },
    {
      kind: 'code',
      lang: 'text',
      title: '.github/workflows/ci.yml',
      code: `name: ci
on: [push, pull_request]

jobs:
  cek:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: dtolnay/rust-toolchain@stable
        with:
          components: rustfmt, clippy
      - run: cargo fmt --check
      - run: cargo clippy --all-targets -- -D warnings
      - run: cargo test --all-features
      - run: cargo doc --no-deps`,
    },
    {
      kind: 'p',
      text: 'Urutan itu disengaja: format paling cepat, lalu lint, lalu test, lalu dokumentasi. Kegagalan murah terjadi lebih dulu sehingga umpan balik datang dalam hitungan detik.',
    },
    {
      kind: 'exercise',
      title: 'Latihan 1 — Rapikan berkas ini',
      prompt:
        'Diberikan kode dengan `return` berlebih, `clone` tak perlu, dan spasi tidak rapi, tentukan urutan perbaikan. Tulis jawaban sebagai daftar: perintah apa yang dijalankan lebih dulu, lalu perubahan manual apa yang tersisa.',
      lang: 'text',
      solution: `1. cargo fmt          -> spasi dan indentasi beres otomatis.
2. cargo clippy       -> daftar saran: needless_return, redundant_clone.
3. Hapus return dan clone yang dilaporkan. Contoh:
   fn tambah(a: i32, b: i32) -> i32 { a + b }
   let s = nama; // bukan nama.clone() bila nama tidak dipakai lagi
4. cargo clippy -- -D warnings  -> harus bersih.
5. cargo test         -> perilaku tidak berubah.`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 2 — Feature opsional',
      prompt:
        'Tambahkan fitur `csv` pada crate yang sudah ada: dependency `csv` opsional, fungsi `pub fn ke_csv(baris: &[&str]) -> String` yang hanya ada bila fitur aktif. Tulis bagian `Cargo.toml` dan potongan `src/lib.rs`-nya.',
      lang: 'toml',
      solution: `[features]
default = []
csv = ["dep:csv"]

[dependencies]
csv = { version = "1", optional = true }

# src/lib.rs
# #[cfg(feature = "csv")]
# pub fn ke_csv(baris: &[&str]) -> String {
#     let mut out = Vec::new();
#     let mut w = csv::Writer::from_writer(&mut out);
#     w.write_record(baris).unwrap();
#     w.flush().unwrap();
#     String::from_utf8(out).unwrap()
# }`,
    },
  ],
  quiz: [
    {
      q: 'Apa bedanya `cargo fmt` dan `cargo fmt --check`?',
      options: [
        '`--check` merapikan berkas, lalu menampilkan daftar perubahannya',
        '`--check` hanya melapor lewat kode keluar, tanpa mengubah berkas apa pun',
        '`--check` hanya memeriksa berkas yang belum di-commit',
        '`--check` juga menjalankan clippy setelah merapikan',
      ],
      answer: 1,
      explain:
        '`--check` dipakai di CI supaya pipeline gagal bila ada berkas yang belum rapi.',
    },
    {
      q: 'Apa yang ditangkap clippy tetapi tidak oleh compiler?',
      options: [
        'Tipe argumen yang tidak cocok dengan parameter fungsi',
        'Kode yang sah tetapi mencurigakan atau berbelit',
        'Reference yang hidup lebih lama daripada datanya',
        'Varian enum yang belum ditangani di `match`',
      ],
      answer: 1,
      explain:
        'Clippy adalah lint tambahan: needless_return, redundant_clone, needless_range_loop, dan ratusan pola lain yang lolos kompilasi.',
    },
    {
      q: 'Apa keistimewaan blok kode di dalam komentar `///`?',
      options: [
        'Hanya diperiksa sintaksnya, tidak pernah dijalankan',
        'Dijalankan sebagai test oleh `cargo test`',
        'Ikut dikompilasi ke dalam biner rilis',
        'Diabaikan, kecuali ditandai dengan `#[test]`',
      ],
      answer: 1,
      explain:
        'Doctest mengompilasi dan menjalankan contoh, sehingga dokumentasi yang salah akan gagal di CI.',
    },
    {
      q: 'Kenapa feature Cargo harus bersifat aditif?',
      options: [
        'Karena Cargo hanya mengizinkan satu feature aktif dalam satu waktu',
        'Karena feature dari semua crate digabung menjadi satu build',
        'Karena feature yang mengurangi kode akan ditolak crates.io',
        'Karena feature dibaca saat runtime dan tidak bisa dibatalkan',
      ],
      answer: 1,
      explain:
        'Gabungan feature berarti hanya penambahan yang aman. Perubahan perilaku harus lewat konfigurasi runtime, bukan feature.',
    },
    {
      q: 'Pada versi `1.2.3`, perubahan mana yang wajib menaikkan ke `2.0.0`?',
      options: [
        'Menambah fungsi publik baru yang belum ada sebelumnya',
        'Memperbaiki bug tanpa mengubah tanda tangan fungsi apa pun',
        'Menghapus fungsi publik',
        'Menandai fungsi publik dengan `#[deprecated]`',
      ],
      answer: 2,
      explain:
        'Menghapus item publik memecah kode pengguna, jadi itu perubahan breaking dan butuh versi mayor baru.',
    },
    {
      q: 'Apa fungsi `cargo publish --dry-run`?',
      options: [
        'Mengunggah crate, tetapi menyembunyikannya dari hasil pencarian',
        'Membangun paketnya persis seperti saat terbit, tanpa mengunggah',
        'Memeriksa apakah nama crate masih tersedia di crates.io',
        'Menaikkan nomor versi tanpa menerbitkannya',
      ],
      answer: 1,
      explain:
        '`--dry-run` menjalankan seluruh proses tanpa mengunggah; ia menangkap berkas yang hilang atau `exclude` yang salah.',
    },
  ],
}
