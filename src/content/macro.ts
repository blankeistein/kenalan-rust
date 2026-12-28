import type { Chapter } from './types'

export const chMacro: Chapter = {
  number: 16,
  slug: 'macro',
  title: 'Macro: Kode yang Menulis Kode',
  subtitle: 'macro_rules!, pengulangan pola, hygiene, dan derive macro.',
  summary:
    'Menulis macro deklaratif dengan pola dan pengulangan, memahami hygiene, serta kapan sebaiknya memakai fungsi saja.',
  minutes: 30,
  level: 'Veteran',
  goals: [
    'Menjelaskan perbedaan macro dengan fungsi dan kapan masing-masing dipakai.',
    'Menulis `macro_rules!` dengan beberapa pola, `$x:expr`, dan pengulangan `$()*`.',
    'Memahami hygiene dan bahaya argumen macro yang dievaluasi berulang.',
    'Mengenali derive macro dan struktur crate proc-macro.',
  ],
  blocks: [
    { kind: 'h', text: 'Kenapa ini penting' },
    {
      kind: 'p',
      text: 'Fungsi menerima **nilai**; macro menerima **potongan kode** dan mengubahnya sebelum program dikompilasi. Bayangkan cetakan kue: kamu tidak memesan kue per bentuk, kamu menyiapkan cetakan sekali lalu menuang adonan ke bentuk apa pun. `println!`, `vec!`, `format!`, `assert_eq!`, dan `#[derive(Debug)]` semuanya macro — selama ini kamu sudah memakainya tanpa menyadarinya.',
    },
    {
      kind: 'p',
      text: 'Macro dipakai ketika fungsi tidak bisa: jumlah argumen berubah-ubah, bentuk sintaksnya khusus (seperti `vec![1, 2, 3]`), atau kode harus dibuat untuk setiap field sebuah struct. Harganya: pesan error lebih sulit dibaca dan kode lebih sulit dirawat. Karena itu aturannya sederhana — **pakai fungsi bila bisa, macro bila tidak bisa**.',
    },
    {
      kind: 'table',
      head: ['Jenis', 'Contoh', 'Dijalankan kapan'],
      rows: [
        ['Declarative (`macro_rules!`)', '`vec!`, macro buatanmu', 'Saat kompilasi, mencocokkan pola'],
        ['Derive', '`#[derive(Debug)]`', 'Saat kompilasi, menambah impl'],
        ['Attribute', '`#[tokio::main]`', 'Saat kompilasi, mengubah item'],
        ['Function-like proc macro', '`sqlx::query!`', 'Saat kompilasi, dari crate `proc-macro`'],
        ['Built-in', '`println!`, `format_args!`', 'Ditangani langsung compiler'],
      ],
    },
    { kind: 'h', text: 'Macro pertama' },
    {
      kind: 'p',
      text: '`macro_rules! nama { pola => hasil; }` mendefinisikan macro deklaratif. Pola dicocokkan seperti `match`, dari atas ke bawah, dan yang cocok pertama dipakai.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `macro_rules! halo {
    () => {
        println!("halo dari macro");
    };
}

fn main() {
    halo!();
    halo!();
}`,
      output: `halo dari macro
halo dari macro`,
    },
    {
      kind: 'p',
      text: 'Perhatikan titik koma di luar blok `{}` pada definisi. Itu bagian dari aturan penulisan, bukan isi macro.',
    },
    { kind: 'h', text: 'Menerima argumen' },
    {
      kind: 'code',
      lang: 'rust',
      title: 'Beberapa pola sekaligus',
      code: `macro_rules! sapa {
    () => {
        println!("Halo, dunia");
    };
    ($nama:expr) => {
        println!("Halo, {}", $nama);
    };
    ($nama:expr, $kali:expr) => {
        for _ in 0..$kali {
            println!("Halo, {}", $nama);
        }
    };
}

fn main() {
    sapa!();
    sapa!("Rust");
    sapa!("Ana", 2);
}`,
      output: `Halo, dunia
Halo, Rust
Halo, Ana
Halo, Ana`,
    },
    {
      kind: 'table',
      head: ['Penanda', 'Cocok untuk'],
      rows: [
        ['`$x:expr`', 'Ekspresi, mis. `1 + 2`, `vec![1]`'],
        ['`$x:ident`', 'Nama, mis. `nama` (berguna untuk nama fungsi)'],
        ['`$x:ty`', 'Tipe, mis. `i32`, `Vec<String>`'],
        ['`$x:literal`', 'Literal, mis. `42`, `"teks"`'],
        ['`$x:tt`', 'Satu token, bahan untuk pola bertingkat'],
        ['`$x:block`', 'Blok `{ ... }`'],
        ['`$x:pat`', 'Pola `match`'],
      ],
    },
    {
      kind: 'callout',
      tone: 'warn',
      title: 'Kalau salah: memakai `$x` lebih dari sekali',
      text: 'Macro menyalin potongan kode, bukan nilainya. Pada `macro_rules! kuadrat { ($x:expr) => { $x * $x }; }`, pemanggilan `kuadrat!(ambil())` menjadi `ambil() * ambil()`: fungsinya berjalan **dua kali**. Simpan dulu ke variabel dengan `let n = $x;`. Berbeda dengan macro C, `$x:expr` tetap satu kesatuan, jadi `kuadrat!(2 + 3)` menghasilkan `25` walau tanpa tanda kurung. Urutan operator baru bisa kacau kalau argumennya ditangkap sebagai token mentah (`$($x:tt)*`).',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'Perbandingan: salah lalu benar',
      code: `macro_rules! kuadrat_salah {
    ($x:expr) => {
        $x * $x
    };
}

macro_rules! kuadrat_benar {
    ($x:expr) => {{
        let n = $x;
        n * n
    }};
}

fn ambil() -> i32 {
    println!("ambil() dipanggil");
    5
}

fn main() {
    println!("salah: {}", kuadrat_salah!(ambil()));
    println!("benar: {}", kuadrat_benar!(ambil()));
}`,
      output: `ambil() dipanggil
ambil() dipanggil
salah: 25
ambil() dipanggil
benar: 25`,
    },
    {
      kind: 'p',
      text: 'Hasil angkanya sama, dan justru itu yang membuat bug ini sulit terlihat. Kalau `ambil()` membaca berkas, mengirim permintaan, atau menaikkan penghitung, versi `kuadrat_salah` melakukannya dua kali.',
    },
    { kind: 'h', text: 'Pengulangan: macro yang menerima berapa pun argumen' },
    {
      kind: 'p',
      text: '`$($x:expr),*` berarti "nol atau lebih `expr`, dipisah koma" (pakai `+` di akhir kalau minimal harus satu). Di sisi kanan, `$( ... )*` mengulang bagian itu untuk setiap `$x` yang cocok. Tambahan `$(,)?` membuat koma di akhir boleh ada.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `macro_rules! daftar {
    ($($x:expr),* $(,)?) => {
        vec![$($x),*]
    };
}

fn main() {
    let angka = daftar![1, 2, 3];
    let kata = daftar!["x", "y",];
    let kosong: Vec<i32> = daftar![];
    println!("{angka:?} {kata:?} {kosong:?}");
}`,
      output: `[1, 2, 3] ["x", "y"] []`,
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'Macro yang membuat beberapa method',
      code: `macro_rules! getter {
    ($nama:ident, $field:ident, $tipe:ty) => {
        fn $nama(&self) -> $tipe {
            self.$field.clone()
        }
    };
}

struct Profil {
    nama: String,
    kota: String,
}

impl Profil {
    getter!(nama, nama, String);
    getter!(kota, kota, String);
}

fn main() {
    let p = Profil {
        nama: String::from("Ana"),
        kota: String::from("Bandung"),
    };
    println!("{} dari {}", p.nama(), p.kota());
}`,
      output: `Ana dari Bandung`,
    },
    { kind: 'h', text: 'Hygiene: nama di dalam macro tidak bocor' },
    {
      kind: 'p',
      text: 'Variabel yang dibuat di dalam macro tidak bertabrakan dengan variabel di luar, dan sebaliknya. Ini disebut hygiene, dan inilah yang membuat macro aman dipakai tanpa takut menimpa nama pengguna.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `macro_rules! pakai_variabel {
    () => {
        let lokal = 10;
        println!("di dalam macro: {lokal}");
    };
}

fn main() {
    let lokal = 1;
    pakai_variabel!();
    println!("di luar macro: {lokal}");
}`,
      output: `di dalam macro: 10
di luar macro: 1`,
    },
    {
      kind: 'p',
      text: 'Karena itu macro bisa dipakai di mana saja tanpa harus memeriksa nama variabel yang sudah ada di sekitarnya.',
    },
    { kind: 'h', text: 'Macro bawaan yang sering kamu pakai' },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    let x = 2 + 3;
    assert_eq!(x, 5);

    let kata = format!("nilai = {x}");
    let vektor = vec![x, x + 1];
    println!("{kata}; {vektor:?}");
}`,
      output: `nilai = 5; [5, 6]`,
    },
    {
      kind: 'p',
      text: '`assert_eq!` panic dengan pesan yang menunjukkan kedua nilai, `format!` menghasilkan `String` tanpa mencetak, dan `dbg!` (sengaja tidak dipakai di contoh ini) mencetak nilai beserta lokasi berkasnya. Semuanya tidak bisa dibuat sebagai fungsi biasa karena menerima format string dan jumlah argumen yang berubah-ubah.',
    },
    { kind: 'h', text: 'Derive macro: menambah kode otomatis' },
    {
      kind: 'p',
      text: '`#[derive(Debug, Clone, PartialEq)]` adalah derive macro: compiler memanggil crate proc-macro yang menghasilkan `impl` untukmu. Membuat sendiri butuh crate terpisah bertipe `proc-macro`; crate biasa tidak bisa memuatnya.',
    },
    {
      kind: 'code',
      lang: 'toml',
      title: 'halo-derive/Cargo.toml',
      code: `[package]
name = "halo-derive"
version = "0.1.0"
edition = "2024"

[lib]
proc-macro = true

[dependencies]
syn = { version = "2", features = ["full"] }
quote = "1"`,
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'halo-derive/src/lib.rs',
      code: `use proc_macro::TokenStream;
use quote::quote;
use syn::{parse_macro_input, DeriveInput};

#[proc_macro_derive(Halo)]
pub fn halo(input: TokenStream) -> TokenStream {
    let ast = parse_macro_input!(input as DeriveInput);
    let nama = &ast.ident;

    quote! {
        impl #nama {
            fn halo(&self) -> &'static str {
                "halo"
            }
        }
    }
    .into()
}`,
    },
    {
      kind: 'p',
      text: '`syn` mengurai kode Rust menjadi struktur data, `quote` menyusun kode baru. Setelah crate itu menjadi dependency, `#[derive(Halo)]` di crate lain akan menambahkan method `halo` ke struct tersebut.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Macro untuk pengujian, bukan untuk keindahan',
      text: 'Macro berguna untuk menghilangkan pengulangan yang benar-benar berulang (ratusan impl, tabel konstanta, DSL kecil). Kalau hanya menghemat tiga baris, tulis fungsi biasa atau trait: idemu akan lebih mudah dibaca, di-`go to definition`, dan diuji.',
    },
    {
      kind: 'exercise',
      title: 'Latihan 1 — Macro `max3!`',
      prompt:
        'Tulis macro `max3!` yang menerima tiga ekspresi dan menghasilkan yang terbesar. Simpan setiap argumen ke variabel lokal agar tidak dievaluasi dua kali, lalu uji dengan `max3!(3, 9, 5)`.',
      lang: 'rust',
      solution: `macro_rules! max3 {
    ($a:expr, $b:expr, $c:expr) => {{
        let a = $a;
        let b = $b;
        let c = $c;
        if a >= b && a >= c {
            a
        } else if b >= c {
            b
        } else {
            c
        }
    }};
}

fn main() {
    println!("{}", max3!(3, 9, 5));
}`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 2 — Macro `peta!` untuk HashMap',
      prompt:
        'Tulis macro `peta!` yang menerima pasangan `kunci => nilai` dipisah koma dan menghasilkan `HashMap`. Uji dengan dua pasangan, lalu cetak jumlah entri dan satu nilai yang dicari.',
      lang: 'rust',
      solution: `use std::collections::HashMap;

macro_rules! peta {
    ($($k:expr => $v:expr),* $(,)?) => {{
        let mut m = HashMap::new();
        $( m.insert($k, $v); )*
        m
    }};
}

fn main() {
    let p = peta! {
        "a" => 1,
        "b" => 2,
    };
    println!("jumlah entri = {}", p.len());
    println!("nilai a = {}", p["a"]);
}`,
    },
  ],
  quiz: [
    {
      q: 'Apa yang membedakan macro dengan fungsi?',
      options: [
        'Macro dijalankan saat runtime, tetapi tanpa biaya pemanggilan',
        'Macro menerima potongan kode dan mengembangkannya saat kompilasi',
        'Macro memeriksa tipe argumennya lebih ketat daripada fungsi',
        'Macro hanya bisa dipakai di crate tempat ia ditulis',
      ],
      answer: 1,
      explain:
        'Macro bekerja pada tingkat sintaks saat kompilasi. Fungsi bekerja pada nilai saat program berjalan.',
    },
    {
      q: 'Apa masalah `($x:expr) => { $x * $x }` bila dipanggil `kuadrat!(ambil())`?',
      options: [
        'Compiler menolak karena `expr` tidak boleh berupa pemanggilan fungsi',
        '`ambil()` dijalankan dua kali karena `$x` ditulis dua kali',
        'Hasilnya salah karena perkalian dikerjakan sebelum `ambil()`',
        '`ambil()` tidak pernah dijalankan karena hanya disalin sebagai teks',
      ],
      answer: 1,
      explain:
        'Macro menyalin ekspresinya ke setiap `$x`, jadi efek sampingnya ikut berulang. Simpan dulu dengan `{ let n = $x; n * n }`.',
    },
    {
      q: 'Apa arti `$($x:expr),*` pada pola macro?',
      options: [
        'Satu atau lebih ekspresi, masing-masing diakhiri koma',
        'Nol atau lebih ekspresi yang dipisah koma',
        'Tepat dua ekspresi yang dipisah koma',
        'Satu ekspresi yang boleh diikuti koma',
      ],
      answer: 1,
      explain:
        '`$( ... )*` berarti pengulangan nol atau lebih, dan `,` adalah pemisahnya. Di sisi kanan, `$( ... )*` mengulang untuk setiap elemen.',
    },
    {
      q: 'Apa yang dimaksud hygiene pada macro?',
      options: [
        'Macro tidak boleh menghasilkan kode yang memuat `unsafe`',
        'Nama buatan macro tidak bertabrakan dengan nama di luarnya',
        'Hasil pengembangan macro otomatis dirapikan oleh `rustfmt`',
        'Macro tidak bisa memakai variabel yang dikirim pemanggilnya',
      ],
      answer: 1,
      explain:
        'Hygiene membuat variabel lokal macro terpisah dari lingkup pemanggil, sehingga tidak ada tabrakan nama yang tak terduga.',
    },
    {
      q: 'Kenapa derive macro harus berada di crate terpisah?',
      options: [
        'Karena macro itu harus bisa diunduh terpisah dari crates.io',
        'Karena macro itu dijalankan compiler, dan crate `proc-macro` hanya boleh mengekspor macro',
        'Karena derive macro memakai edition yang berbeda dari crate utama',
        'Karena `syn` dan `quote` tidak boleh menjadi dependency biasa',
      ],
      answer: 1,
      explain:
        'Crate bertipe `proc-macro` dijalankan oleh compiler dan dibatasi hanya mengekspor macro, jadi ia harus crate tersendiri.',
    },
    {
      q: 'Kapan sebaiknya TIDAK memakai macro?',
      options: [
        'Saat jumlah argumennya berbeda-beda di setiap pemanggilan',
        'Saat butuh sintaks khusus yang tidak bisa ditulis sebagai fungsi',
        'Saat fungsi biasa sudah cukup',
        'Saat implementasi trait yang sama harus dibuat untuk banyak struct',
      ],
      answer: 2,
      explain:
        'Macro mengorbankan keterbacaan dan pesan error yang jelas. Kalau fungsi atau trait bisa, pilih itu.',
    },
  ],
}
