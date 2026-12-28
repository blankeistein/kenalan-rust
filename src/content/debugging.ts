import type { Chapter } from './types'

export const chDebugging: Chapter = {
  number: 5,
  slug: 'debugging',
  title: 'Membaca Error dan Men-debug',
  subtitle: 'Tiga error yang paling sering menimpa pemula, dan cara menemukan bug yang lolos dari compiler.',
  summary:
    'E0308, E0382, E0425, membaca pesan rustc dari atas, dbg!, derive Debug, assert, backtrace, dan test sebagai jaring pengaman.',
  minutes: 22,
  level: 'Pemula',
  goals: [
    'Membaca pesan rustc: lokasi, sebab, dan saran perbaikannya.',
    'Mengenali dan memperbaiki `E0308`, `E0382`, dan `E0425` dalam hitungan detik.',
    'Memakai `dbg!` dan `{:#?}` untuk melihat nilai di tengah program.',
    'Menangkap regresi dengan `assert!`, `#[test]`, dan `RUST_BACKTRACE`.',
  ],
  blocks: [
    {
      kind: 'p',
      text: 'Mekanik yang baik tidak menghafal semua kode error; ia tahu **di mana harus melihat**. Pesan rustc selalu berbentuk sama: satu baris ringkas, satu panah ke lokasi, lalu keterangan `expected` dan `found`. Belajar membaca tiga baris pertama itu menghemat berjam-jam.',
    },
    {
      kind: 'table',
      head: ['Kode', 'Arti singkat', 'Obat paling umum'],
      rows: [
        ['`E0308`', 'Tipe tidak cocok', 'Samakan tipe, atau konversi dengan `parse`/`as`/`from`'],
        ['`E0382`', 'Memakai nilai yang sudah dipindah', 'Pinjam dengan `&`, atau `clone`'],
        ['`E0425`', 'Nama tidak ditemukan', 'Periksa ejaan, scope, dan `use`'],
        ['`E0502`', 'Pinjam mutable saat masih dipinjam lain', 'Pendekkan masa pinjaman'],
        ['`E0599`', 'Method tidak ada untuk tipe itu', 'Cek tipe sebenarnya, tambah `use` trait'],
      ],
    },
    {
      kind: 'p',
      text: 'Aturan membaca: **baris pertama** memberi jenis masalah, baris `-->` memberi lokasi persis (berkas:baris:kolom), dan blok `help:` di bawah sering berisi perbaikan yang bisa langsung disalin.',
    },
    { kind: 'h', text: 'E0308: tipe tidak cocok' },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    let umur: u8 = "17";
    println!("{umur}");
}`,
      output: `error[E0308]: mismatched types
 --> src/main.rs:2:19
  |
2 |     let umur: u8 = "17";
  |               --   ^^^^ expected \`u8\`, found \`&str\`
  |               |
  |               expected due to this

help: if you meant to write a string literal, use double quotes`,
    },
    {
      kind: 'p',
      text: 'Cara membacanya: variabel dideklarasikan `u8` (tanda `--` di bawah `u8`), tetapi yang diberikan adalah `&str` (tanda `^^^^` di bawah `"17"`). Yang perlu dibetulkan adalah **nilai**, bukan anotasi tipenya, karena 17 memang angka.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    let umur: u8 = 17;                  // literal angka
    let dari_teks: u8 = "18".parse().unwrap(); // teks jadi angka
    let besar = umur as u16 + 1000;     // perluas tipe dengan as
    println!("{umur} {dari_teks} {besar}");
}`,
      output: `17 18 1017`,
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'expected dan found',
      text: 'Kata `expected` selalu menyebut apa yang diminta konteks (anotasi, parameter fungsi, isi `Vec`), `found` menyebut apa yang benar-benar kamu berikan. Selisih di antara keduanya adalah jawabannya.',
    },
    { kind: 'h', text: 'E0382: memakai nilai yang sudah dipindah' },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    let data = vec![1, 2, 3];
    let a = data;
    println!("{:?}", data);
}`,
      output: `error[E0382]: borrow of moved value: \`data\`
 --> src/main.rs:4:20
  |
2 |     let data = vec![1, 2, 3];
  |         ---- move occurs because \`data\` has type \`Vec<i32>\`, which does not implement the \`Copy\` trait
3 |     let a = data;
  |             ---- value moved here
4 |     println!("{:?}", data);
  |                      ^^^^ value borrowed here after move
  |
help: consider cloning the value if the performance cost is acceptable`,
    },
    {
      kind: 'p',
      text: '`Vec` tidak `Copy`: menugaskannya memindahkan kepemilikan. Setelah baris 3, `data` kosong secara logis dan compiler melarang memakainya. Tiga perbaikan yang sah, pilih sesuai niat:',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    let data = vec![1, 2, 3];

    let a = &data;              // 1. pinjam, bukan pindah
    println!("lewat pinjaman: {a:?}");

    let b = data.clone();       // 2. salin isi (ada biaya)
    println!("salinan: {b:?}");

    pakai(data);                // 3. serahkan kepemilikan, jangan dipakai lagi
    // println!("{data:?}");    // ini akan E0382
}

fn pakai(v: Vec<i32>) {
    println!("dipakai: {v:?}");
}`,
      output: `lewat pinjaman: [1, 2, 3]
salinan: [1, 2, 3]
dipakai: [1, 2, 3]`,
    },
    {
      kind: 'p',
      text: 'Tipe yang `Copy` — semua angka, `bool`, `char`, dan tuple dari tipe `Copy` — tidak mengalami ini karena penugasan menyalin nilainya.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    let x = 5;
    let y = x;
    println!("x = {x}, y = {y}"); // tetap boleh
}`,
      output: `x = 5, y = 5`,
    },
    { kind: 'h', text: 'E0425: nama tidak ditemukan' },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    let total = 3;
    println!("{jumlah}");
}`,
      output: `error[E0425]: cannot find value \`jumlah\` in this scope
 --> src/main.rs:3:14
  |
3 |     println!("{jumlah}");
  |              ^^^^^^^^ help: a local variable with a similar name exists: \`total\``,
    },
    {
      kind: 'p',
      text: 'Bagian `help:` di sini adalah yang paling berharga. Rust membandingkan nama yang mirip di scope dan menawarkan penggantinya, jadi salah ketik biasanya selesai dalam satu baris. Bila nama benar tetapi tetap tidak ditemukan, penyebabnya scope (`}` terlalu cepat) atau `use` yang hilang.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use std::collections::HashMap;

fn main() {
    let mut stok: HashMap<&str, u32> = HashMap::new();
    stok.insert("kopi", 4);
    println!("{}", stok.get("kopi").copied().unwrap_or(0));
    // println!("{}", peta.get("kopi")); // E0425: peta tidak ada
}`,
      output: `4`,
    },
    { kind: 'h', text: 'Melihat nilai di antara langkah' },
    {
      kind: 'p',
      text: 'Bug yang lolos compiler berarti program berjalan tetapi hasilnya salah. Di titik itu kamu butuh melihat nilai. Cara paling dasar: `eprintln!` yang menulis ke **stderr**, jadi tidak mengotori stdout yang mungkin dipipe ke program lain.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn bagi(a: i32, b: i32) -> i32 {
    let hasil = a / b;
    eprintln!("a = {a}, b = {b}, hasil = {hasil}");
    hasil
}

fn main() {
    let x = bagi(10, 2);
    eprintln!("bagi(10, 2) = {x}");
    println!("x = {x}");
}`,
      output: `a = 10, b = 2, hasil = 5
bagi(10, 2) = 5
x = 5`,
    },
    {
      kind: 'ul',
      items: [
        'Tulis nama variabel bersama nilainya dalam satu baris log, supaya keluaran mudah dibaca.',
        '`eprintln!` memakai `Display`; untuk struct pakai `{:?}` atau turunkan `Debug` lebih dulu.',
        'Shorthand bawaan Rust untuk keperluan ini adalah `dbg!`: ia menambahkan nama ekspresi, berkas, dan nomor baris, menulis ke stderr, lalu mengembalikan nilai aslinya sehingga bisa diselipkan di tengah ekspresi. Jangan ditinggalkan di kode produksi: `clippy` menandainya lewat lint `dbg_macro`.',
      ],
    },
    {
      kind: 'p',
      text: 'Untuk data bersarang, `{:#?}` mencetak satu field per baris sehingga perbedaan antar level terlihat:',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `#[derive(Debug)]
struct Item {
    nama: String,
    tag: Vec<String>,
}

fn main() {
    let item = Item {
        nama: String::from("kopi"),
        tag: vec![String::from("minuman"), String::from("panas")],
    };
    println!("{item:#?}");
}`,
      output: `Item {
    nama: "kopi",
    tag: [
        "minuman",
        "panas",
    ],
}`,
    },
    { kind: 'h', text: 'Menangkap bug dengan assert dan test' },
    {
      kind: 'p',
      text: '`assert!` menghentikan program saat asumsi dilanggar, dan pesannya kamu tulis sendiri. Ini lebih baik daripada hasil salah yang menjalar jauh ke bawah.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn rata_rata(data: &[i32]) -> f64 {
    assert!(!data.is_empty(), "data kosong");
    data.iter().sum::<i32>() as f64 / data.len() as f64
}

fn main() {
    assert_eq!(rata_rata(&[2, 4, 6]), 4.0);
    println!("cek pertama lolos");
    println!("{}", rata_rata(&[]));
}`,
      output: `cek pertama lolos
thread 'main' panicked at src/main.rs:2:5:
data kosong
note: run with \`RUST_BACKTRACE=1\` environment variable to display a backtrace`,
    },
    {
      kind: 'table',
      head: ['Makro', 'Kapan gagal', 'Dipakai untuk'],
      rows: [
        ['`assert!`', 'kondisi `false`', 'asumsi sederhana'],
        ['`assert_eq!`', 'dua nilai berbeda', 'memeriksa hasil hitung'],
        ['`assert_ne!`', 'dua nilai sama', 'memastikan sudah berubah'],
        ['`debug_assert!`', 'sama, tetapi hanya di build debug', 'pemeriksaan mahal'],
      ],
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn normalisasi(nilai: f64) -> f64 {
    nilai.clamp(0.0, 1.0)
}

fn main() {
    debug_assert!(normalisasi(5.0) <= 1.0);
    println!("{:.2}", normalisasi(5.0));
}`,
      output: `1.00`,
    },
    {
      kind: 'p',
      text: 'Backtrace menunjukkan rantai pemanggilan saat panic. Setel `RUST_BACKTRACE=1` sebelum menjalankan program:',
    },
    {
      kind: 'code',
      lang: 'bash',
      title: 'Terminal',
      code: `RUST_BACKTRACE=1 cargo run
# atau, untuk melihat frame dari crate sendiri:
RUST_BACKTRACE=full cargo run 2>&1 | head -30`,
      output: `   0: rust_begin_unwind
   1: core::panicking::panic_fmt
   2: debug::rata_rata
             at ./src/main.rs:2:5
   3: debug::main
             at ./src/main.rs:10:20`,
    },
    {
      kind: 'p',
      text: 'Frame yang menunjuk ke berkasmu sendiri adalah tempat bug. Frame di `core` atau `std` hanya jalur panic-nya. Bila panic terjadi di `unwrap`, pesan `called Result::unwrap() on an Err value: ...` memberi tahu nilai galatnya — itulah petunjuk pertama.',
    },
    { kind: 'h', text: 'Kebiasaan yang menghemat waktu' },
    {
      kind: 'ol',
      items: [
        '`cargo check` dulu, bukan `cargo run`: error tipe muncul tanpa menunggu codegen.',
        'Baca error **paling atas**, bukan yang terakhir; error berikutnya sering akibat error pertama.',
        '`cargo clippy` menangkap pola mencurigakan yang tidak dianggap error oleh compiler.',
        '`cargo fmt` sebelum men-debug, agar baris yang ditunjuk compiler sama dengan yang kamu baca.',
        'Ubah satu hal, jalankan lagi. Beberapa perubahan sekaligus membuat penyebab tidak terlihat.',
      ],
    },
    {
      kind: 'code',
      lang: 'bash',
      title: 'Terminal',
      code: `cargo check
cargo clippy -- -D warnings
cargo fmt`,
      output: `    Checking belajar v0.1.0 (/home/you/belajar)
    Finished \`dev\` profile [unoptimized + debuginfo] target(s) in 0.41s`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 1 — Perbaiki tiga error',
      prompt:
        'Program berikut punya tiga error: `E0308` (tipe), `E0382` (move), dan `E0425` (nama). Tebak ketiganya dari kode sebelum menjalankan compiler, lalu perbaiki sehingga mencetak `total = 60`.',
      lang: 'rust',
      solution: `fn main() {
    // perbaikan E0308: dari &str ke angka
    let harga: i64 = "25".parse().unwrap();
    // perbaikan E0382: pinjam, bukan pindah
    let barang = vec!["kopi", "teh"];
    cetak(&barang);
    // perbaikan E0425: nama variabel benar
    let total = harga * barang.len() as i64;
    println!("total = {total}");
}

fn cetak(daftar: &[&str]) {
    for b in daftar {
        println!("- {b}");
    }
}`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 2 — Lacak nilai di tengah perhitungan',
      prompt:
        'Fungsi berikut mengembalikan 0 untuk semua masukan. Tambahkan `eprintln!` di dua titik (argumen masuk dan hasil antara), jalankan, dan jelaskan dari log mengapa hasilnya selalu 0. Perbaiki fungsinya.',
      lang: 'rust',
      solution: `fn persen(bagian: u32, total: u32) -> u32 {
    eprintln!("masuk: bagian = {bagian}, total = {total}");
    let rasio = bagian / total;          // bug: pembagian bulat, 3/4 = 0
    eprintln!("rasio = {rasio}");
    (rasio * 100) as u32
}

fn persen_benar(bagian: u32, total: u32) -> f64 {
    assert!(total > 0, "total tidak boleh nol");
    bagian as f64 / total as f64 * 100.0
}

fn main() {
    println!("{}", persen(3, 4));        // 0
    println!("{:.1}", persen_benar(3, 4)); // 75.0
}`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 3 — Jaring pengaman dengan assert_eq!',
      prompt:
        'Tulis fungsi `selisih_terbesar(&[i32]) -> Option<i32>` yang mengembalikan selisih antara nilai terbesar dan terkecil, atau `None` bila data kosong. Lindungi fungsi dengan tiga `assert_eq!` di `main` yang menguji: data kosong, satu elemen, dan data campuran.',
      lang: 'rust',
      solution: `fn selisih_terbesar(data: &[i32]) -> Option<i32> {
    let min = data.iter().min()?;
    let max = data.iter().max()?;
    Some(max - min)
}

fn main() {
    assert_eq!(selisih_terbesar(&[]), None);
    assert_eq!(selisih_terbesar(&[7]), Some(0));
    assert_eq!(selisih_terbesar(&[3, -2, 9, 4]), Some(11));
    println!("semua cek lolos");
}`,
    },
  ],
  quiz: [
    {
      q: 'Di baris mana kamu menemukan lokasi error sebenarnya pada keluaran rustc?',
      options: [
        'Baris `-->` yang menunjuk berkas, baris, dan kolom',
        'Baris `error[E0308]` yang memuat kode dan judul error',
        'Baris `help:` yang berisi saran perbaikan',
        'Baris terakhir yang menyarankan `rustc --explain`',
      ],
      answer: 0,
      explain:
        'Panah `-->` memberi lokasi persis. Angka ketiga adalah kolom, sehingga kamu bisa langsung menaruh kursor di sana.',
    },
    {
      q: 'Apa arti `expected u8, found &str` pada E0308?',
      options: [
        'Konteks meminta `u8`, tetapi nilai yang diberikan bertipe `&str`',
        'Nilai `u8` diberikan, padahal konteksnya meminta `&str`',
        'Variabel bertipe `u8` belum diberi nilai awal',
        '`&str` bisa diubah ke `u8`, tetapi harus lewat `as`',
      ],
      answer: 0,
      explain:
        '`expected` adalah tipe yang diminta konteks; `found` tipe yang kamu berikan. Selisih keduanya adalah yang harus dibetulkan.',
    },
    {
      q: 'Kapan `E0382` muncul?',
      options: [
        'Saat nilai yang tidak `Copy` dipakai lagi setelah dipindahkan',
        'Saat dua pinjaman mutable aktif pada waktu yang sama',
        'Saat tipe nilai kembalian berbeda dari tanda tangan fungsi',
        'Saat reference hidup lebih lama daripada data yang ditunjuknya',
      ],
      answer: 0,
      explain:
        'Pemindahan membuat variabel lama tidak valid. Compiler melaporkan pemakaian setelah move beserta lokasi move-nya.',
    },
    {
      q: 'Perbaikan mana yang paling murah untuk `let a = data; println!("{data:?}")` bila data tidak perlu dimiliki?',
      options: [
        'Pinjam dengan `let a = &data;`',
        'Pindahkan `println!` ke fungsi lain',
        'Tulis `let a = data.clone();`',
        'Ubah `data` menjadi `let mut data`',
      ],
      answer: 0,
      explain:
        'Pinjaman tidak menyalin data. `clone` juga benar tetapi membayar alokasi dan salinan yang tidak perlu.',
    },
    {
      q: 'Kode error apa yang muncul saat nama variabel salah ketik?',
      options: [
        '`E0308` mismatched types',
        '`E0382` borrow of moved value',
        '`E0425` cannot find value',
        '`E0502` cannot borrow as mutable',
      ],
      answer: 2,
      explain:
        '`E0425` berarti nama tidak ada di scope; rustc biasanya menambahkan `help` berisi nama mirip yang ada.',
    },
    {
      q: 'Apa kelebihan `dbg!` dibanding `println!` untuk men-debug?',
      options: [
        'Mencetak lokasi dan nilainya, lalu mengembalikan nilai itu',
        'Mencetak ke stdout dan otomatis dibuang di build rilis',
        'Bisa mencetak tipe apa pun walau tidak punya `Debug`',
        'Menghentikan program sejenak supaya nilainya bisa diperiksa',
      ],
      answer: 0,
      explain:
        'Karena mengembalikan nilai, `dbg!` bisa diselipkan di tengah ekspresi tanpa mengubah alur program.',
    },
    {
      q: 'Di mana `dbg!` menulis keluarannya?',
      options: [
        'stdout',
        'stderr',
        'Berkas `debug.log`',
        'Panel output editor',
      ],
      answer: 1,
      explain:
        'Seperti `eprintln!`, `dbg!` menulis ke stderr sehingga tidak mengotori stdout program.',
    },
    {
      q: 'Apa beda `assert!` dan `debug_assert!`?',
      options: [
        '`debug_assert!` hanya aktif di build debug dan hilang di build rilis',
        '`assert!` memeriksa saat kompilasi, `debug_assert!` saat runtime',
        '`debug_assert!` hanya mencetak peringatan, tidak pernah panic',
        '`assert!` hanya boleh dipakai di dalam fungsi `#[test]`',
      ],
      answer: 0,
      explain:
        '`debug_assert!` dilewati di profil rilis, cocok untuk pemeriksaan mahal yang tidak perlu di produksi.',
    },
    {
      q: 'Bagaimana cara menampilkan backtrace saat panic?',
      options: [
        'Jalankan dengan `RUST_BACKTRACE=1`',
        'Jalankan `cargo run --backtrace`',
        'Tambahkan `#[derive(Debug)]` pada fungsi `main`',
        'Kompilasi dengan `cargo build --release`',
      ],
      answer: 0,
      explain:
        'Variabel lingkungan `RUST_BACKTRACE=1` (atau `full`) membuat runtime panic mencetak rantai pemanggilan.',
    },
    {
      q: 'Kenapa error pertama di keluaran rustc yang harus dibaca?',
      options: [
        'Karena error berikutnya sering hanya akibat dari error pertama',
        'Karena rustc mengurutkan error dari yang paling parah',
        'Karena rustc berhenti memeriksa setelah menemukan satu error',
        'Karena error setelahnya selalu berupa peringatan',
      ],
      answer: 0,
      explain:
        'Satu kesalahan tipe bisa memicu puluhan error turunan. Perbaiki yang teratas, lalu kompilasi ulang.',
    },
  ],
}
