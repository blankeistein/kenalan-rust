import type { Chapter } from './types'

export const ch01: Chapter = {
  number: 1,
  slug: 'pengenalan',
  title: 'Mengenal Rust & Memasang Toolchain',
  subtitle: 'Kenapa Rust ada, cara memasangnya, dan alur kerja cargo sehari-hari.',
  summary: 'Instalasi rustup, hello world, cargo new/run/check, dan konfigurasi editor.',
  minutes: 18,
  level: 'Pemula',
  goals: [
    'Menjelaskan masalah yang diselesaikan Rust dan siapa yang memakainya.',
    'Memasang Rust dengan rustup dan memverifikasi versinya.',
    'Membuat, menjalankan, dan memeriksa proyek dengan cargo.',
    'Mengetahui perintah cargo yang dipakai setiap hari.',
  ],
  blocks: [
    {
      kind: 'p',
      text: 'Sebelum memasak, dapur harus siap: kompor menyala, pisau tajam, bahan di tempatnya. Bab ini adalah menyiapkan dapur itu — bukan teori bahasa, tetapi memastikan perintah `rustc`, `cargo`, dan editor benar-benar bekerja di komputermu. Tanpa langkah ini, semua bab berikutnya hanya bacaan.',
    },
    {
      kind: 'table',
      head: ['Alat', 'Perannya', 'Perintah kunci'],
      rows: [
        ['`rustup`', 'Memasang dan mengganti versi Rust', '`rustup update`'],
        ['`rustc`', 'Compiler; jarang dipanggil langsung', '`rustc --version`'],
        ['`cargo`', 'Build, test, dependency, rilis', '`cargo new`, `cargo run`'],
        ['`rust-analyzer`', 'Autocomplete dan error di editor', 'Dipasang di ekstensi editor'],
        ['`rustfmt` + `clippy`', 'Format dan lint (bab 18)', '`cargo fmt`, `cargo clippy`'],
      ],
    },
    {
      kind: 'p',
      text: 'Rust adalah bahasa pemrograman sistem yang cepat seperti C++ tetapi dengan jaminan keamanan memori yang diperiksa saat kompilasi. Tidak ada garbage collector, tidak ada null yang tiba-tiba muncul, dan tidak ada data race di kode aman (safe). Semua jaminan itu datang dari satu ide besar bernama **ownership**, yang akan kita pelajari di bab 4.',
    },
    {
      kind: 'p',
      text: 'Rust dipakai di kernel Linux, Firefox (mesin Servo), Windows, Cloudflare, Discord, Dropbox, dan AWS. Bahasa ini juga populer untuk WebAssembly, CLI, dan layanan jaringan berperforma tinggi.',
    },
    {
      kind: 'table',
      head: ['Kebutuhan', 'Solusi di Rust'],
      rows: [
        ['Performa setara C/C++', 'Tanpa GC, kompilasi ke kode native lewat LLVM'],
        ['Keamanan memori', 'Borrow checker menolak use-after-free saat kompilasi'],
        ['Konkurensi aman', 'Tipe `Send`/`Sync` mencegah data race pada kode safe'],
        ['Tooling terpadu', '`cargo` untuk build, test, doc, dan publikasi'],
      ],
    },
    { kind: 'h', text: 'Memasang Rust' },
    {
      kind: 'p',
      text: 'Selalu pasang Rust lewat `rustup`, bukan lewat paket distribusi Linux. `rustup` mengelola versi compiler (toolchain) dan komponen tambahan seperti `clippy` dan `rustfmt`.',
    },
    {
      kind: 'code',
      lang: 'bash',
      title: 'Terminal',
      code: `curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
source "$HOME/.cargo/env"

rustc --version
cargo --version`,
      output: `rustc 1.83.0 (90b35a623 2024-11-26)
cargo 1.83.0 (5ffbef321 2024-10-29)`,
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Di Windows',
      text: 'Unduh rustup-init.exe dari rustup.rs. Installer akan menawarkan pemasangan "Visual Studio C++ Build Tools" — setujui, karena linker MSVC dibutuhkan untuk menghasilkan .exe.',
    },
    {
      kind: 'p',
      text: 'Setelah terpasang, perbarui toolchain dan pasang komponen kualitas kode:',
    },
    {
      kind: 'code',
      lang: 'bash',
      title: 'Terminal',
      code: `rustup update
rustup component add clippy rustfmt`,
    },
    { kind: 'h', text: 'Hello world tanpa cargo' },
    {
      kind: 'p',
      text: 'Bentuk paling sederhana: satu file, satu fungsi `main`, dikompilasi langsung dengan `rustc` — tanpa cargo, tanpa folder proyek.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'halo.rs',
      code: `fn main() {
    println!("Halo, dunia!");
}`,
    },
    {
      kind: 'code',
      lang: 'bash',
      title: 'Terminal',
      code: `rustc halo.rs
./halo`,
      output: `Halo, dunia!`,
    },
    {
      kind: 'p',
      text: '`println!` bukan fungsi biasa melainkan **macro** (ditandai tanda seru). Macro bisa menerima jumlah argumen berapa pun dan memeriksa format string saat kompilasi, sesuatu yang tidak bisa dilakukan fungsi biasa.',
    },
    { kind: 'h', text: 'Proyek dengan cargo' },
    {
      kind: 'p',
      text: 'Untuk proyek sungguhan, `cargo` mengurus struktur folder, dependency, build, test, dan dokumentasi. Satu perintah untuk membuat proyek baru:',
    },
    {
      kind: 'code',
      lang: 'bash',
      title: 'Terminal',
      code: `cargo new sapa
cd sapa
cargo run`,
      output: `   Compiling sapa v0.1.0 (/home/kamu/sapa)
    Finished \`dev\` profile [unoptimized + debuginfo] target(s) in 0.42s
     Running \`target/debug/sapa\`
Hello, world!`,
    },
    {
      kind: 'p',
      text: 'Cargo membuat dua berkas penting. `Cargo.toml` adalah manifes proyek, sedangkan `src/main.rs` adalah entry point executable.',
    },
    {
      kind: 'code',
      lang: 'toml',
      title: 'Cargo.toml',
      code: `[package]
name = "sapa"
version = "0.1.0"
edition = "2021"

[dependencies]`,
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    let nama = "Rust";
    println!("Halo, {nama}!");
    println!("Halo juga, {}!", "dunia");
}`,
      output: `Halo, Rust!
Halo juga, dunia!`,
    },
    {
      kind: 'p',
      text: 'Perhatikan `{nama}`: sejak Rust 2021, nama variabel bisa langsung disisipkan ke dalam kurung kurawal. Ini setara dengan `println!("Halo, {}!", nama)` tetapi lebih ringkas.',
    },
    {
      kind: 'table',
      head: ['Perintah', 'Kegunaan'],
      rows: [
        ['`cargo new nama`', 'Membuat proyek binary baru'],
        ['`cargo new nama --lib`', 'Membuat library baru'],
        ['`cargo build`', 'Kompilasi mode debug ke `target/debug/`'],
        ['`cargo run`', 'Kompilasi lalu jalankan binary utama'],
        ['`cargo check`', 'Cek tipe tanpa menghasilkan binary (paling cepat)'],
        ['`cargo test`', 'Menjalankan semua unit & integration test'],
        ['`cargo fmt`', 'Merapikan format kode sesuai gaya resmi'],
        ['`cargo clippy`', 'Lint tambahan di luar compiler'],
      ],
    },
    {
      kind: 'callout',
      tone: 'info',
      title: 'check vs build',
      text: 'Selama menulis kode, gunakan `cargo check` — hasilnya sama secara diagnostik tetapi jauh lebih cepat karena melewati tahap codegen. Jalankan `cargo build` hanya ketika kamu benar-benar butuh file binary.',
    },
    { kind: 'h', text: 'Mode debug dan release' },
    {
      kind: 'p',
      text: 'Kompilasi debug menyertakan informasi debug dan tidak mengoptimasi, sehingga cepat dikompilasi tetapi lambat dijalankan. Untuk mengukur performa atau merilis program, pakai `--release`.',
    },
    {
      kind: 'code',
      lang: 'bash',
      title: 'Terminal',
      code: `cargo build --release
./target/release/sapa`,
    },
    {
      kind: 'p',
      text: 'Berkas build disimpan di `target/`, yang otomatis masuk `.gitignore` saat proyek dibuat cargo.',
    },
    { kind: 'h', text: 'Editor dan rust-analyzer' },
    {
      kind: 'p',
      text: 'Pasang ekstensi **rust-analyzer** di VS Code, Neovim, atau JetBrains. Ekstensi ini memberi autocomplete, lompat ke definisi, inline type hint, dan quick fix yang akurat karena memakai compiler asli.',
    },
    {
      kind: 'ul',
      items: [
        'VS Code: ekstensi `rust-analyzer` (bukan ekstensi `Rust` lama).',
        'Format otomatis: aktifkan `editor.formatOnSave` dan set `rust-analyzer.rustfmt.extraArgs`.',
        'Clippy otomatis: set `rust-analyzer.check.command` ke `clippy`.',
      ],
    },
    {
      kind: 'exercise',
      title: 'Latihan 1 — Proyek pertama',
      prompt:
        'Buat proyek binary bernama `kalkulator` dengan cargo. Di `main.rs`, deklarasikan tiga variabel: `a = 12`, `b = 4`, dan `hasil = a * b`. Cetak dengan format `12 x 4 = 48`. Jalankan dengan `cargo run`.',
      lang: 'rust',
      solution: `fn main() {
    let a = 12;
    let b = 4;
    let hasil = a * b;
    println!("{a} x {b} = {hasil}");
}`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 2 — Cek toolchain sendiri',
      prompt:
        'Jalankan `rustc --version` dan `cargo --version` di terminal, lalu tulis program yang mencetak versi Rust yang kamu pakai dan satu kalimat ajakan belajar.',
      lang: 'rust',
      solution: `fn main() {
    // ganti dengan keluaran rustc --version di komputermu
    let versi = "rustc 1.83.0";
    println!("Toolchain: {versi}");
    println!("Mari belajar ownership dari nol.");
}`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 3 — Proyek pertama dari nol',
      prompt:
        'Jalankan `cargo new sapaan --bin`, lalu ubah `src/main.rs` supaya mencetak dua baris: `sapaan v0.1.0` (nama dan versi diambil dari metadata paket, bukan ditulis manual) dan `Halo dari Rust!`. Setelah itu jalankan `cargo run`, lalu `cargo build --release` dan sebutkan di folder mana binary rilisnya berada.',
      lang: 'rust',
      solution: `// src/main.rs
fn main() {
    println!("{} v{}", env!("CARGO_PKG_NAME"), env!("CARGO_PKG_VERSION"));
    println!("Halo dari Rust!");
}

// di terminal:
//   cargo run                 -> build debug, langsung jalankan
//   cargo build --release     -> binary di target/release/sapaan
//   ./target/release/sapaan   -> jalankan tanpa cargo`,
    },
  ],
  quiz: [
    {
      q: 'Apa keuntungan utama Rust dibanding bahasa dengan garbage collector?',
      options: [
        'Sintaksnya lebih pendek',
        'Tidak ada jeda GC karena manajemen memori diperiksa saat kompilasi',
        'Rust berjalan di browser tanpa kompilasi',
        'Rust tidak membutuhkan tipe data',
      ],
      answer: 1,
      explain:
        'Rust tidak memakai GC. Pemilik memori (owner) ditentukan saat kompilasi, sehingga tidak ada runtime yang memindai heap dan tidak ada jeda tak terduga.',
    },
    {
      q: 'Perintah untuk membuat proyek binary baru adalah...',
      options: ['cargo init', 'cargo new nama', 'cargo create nama', 'cargo build --new'],
      answer: 1,
      explain:
        '`cargo new nama` membuat proyek binary berikut folder src, Cargo.toml, dan git repository. Tambahkan `--lib` untuk library.',
    },
    {
      q: 'Kenapa `cargo check` lebih cepat dari `cargo build`?',
      options: [
        'Karena tidak memeriksa tipe',
        'Karena tidak menjalankan codegen (tidak menghasilkan binary)',
        'Karena melewati borrow checker',
        'Karena memakai mode release',
      ],
      answer: 1,
      explain:
        '`cargo check` tetap menjalankan pemeriksaan tipe dan borrow checker, tetapi berhenti sebelum tahap menghasilkan kode mesin, sehingga jauh lebih cepat.',
    },
    {
      q: 'Apa itu `println!`?',
      options: [
        'Fungsi biasa dari std',
        'Method pada tipe String',
        'Macro yang memeriksa format string saat kompilasi',
        'Operator bawaan bahasa',
      ],
      answer: 2,
      explain:
        'Tanda `!` menandakan macro. Format string diperiksa saat kompilasi, sehingga `println!("{}", x)` gagal build bila tipe `x` tidak bisa diformat.',
    },
    {
      q: 'Apa yang dilakukan `cargo build` dibanding `rustc main.rs`?',
      options: [
        'Membaca `Cargo.toml`, mengunduh dependensi, lalu mengompilasi seluruh paket ke `target/`',
        'Hanya memeriksa sintaks tanpa menghasilkan biner',
        'Menjalankan program setelah dikompilasi',
        'Mengunggah kode ke crates.io',
      ],
      answer: 0,
      explain:
        '`cargo build` mengurus dependensi, profil, dan tata letak keluaran; `rustc` hanya mengompilasi satu berkas.',
    },
    {
      q: 'Di mana fungsi `main` harus berada pada program Rust biasa?',
      options: [
        'Di crate root paket biner, yaitu `src/main.rs`',
        'Di berkas mana pun asalkan bernama `main.rs`',
        'Di dalam `Cargo.toml`',
        'Di dalam modul `tests`',
      ],
      answer: 0,
      explain:
        'Paket biner memakai `src/main.rs` sebagai titik masuk; crate pustaka di `src/lib.rs` tidak punya `main`.',
    },
  ],
}
