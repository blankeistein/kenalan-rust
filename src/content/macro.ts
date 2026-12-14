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
    'Memahami hygiene dan bahaya penggantian teks tanpa tanda kurung.',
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
      title: 'Kalau salah: lupa tanda kurung di sekitar `$x`',
      text: 'Macro mengganti teks, bukan mengevaluasi argumen. `macro_rules! kuadrat { ($x:expr) => { $x * $x }; }` membuat `kuadrat!(2 + 3)` menjadi `2 + 3 * 2 + 3`, hasilnya `11`, bukan `25`. Selalu tulis `($x) * ($x)` atau bungkus hasilnya dengan `{{ ... }}`. Ini kesalahan paling umum saat pertama menulis macro.',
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

fn main() {
    println!("salah: {}", kuadrat_salah!(2 + 3));
    println!("benar: {}", kuadrat_benar!(2 + 3));
}`,
      output: `salah: 11
benar: 25`,
    },
    {
      kind: 'p',
      text: 'Versi `kuadrat_benar` sekaligus menghindari masalah lain: argumen `$x` hanya dievaluasi **sekali**, jadi `kuadrat!(fungsi_mahal())` tidak memanggil fungsi itu dua kali.',
    },
    { kind: 'h', text: 'Pengulangan: macro yang menerima berapa pun argumen' },
    {
      kind: 'p',
      text: '`$($x:expr),*` berarti "satu atau lebih `expr`, dipisah koma". Di sisi kanan, `$( ... )*` mengulang bagian itu untuk setiap `$x` yang cocok. Tambahan `$(,)?` membuat koma di akhir boleh ada.',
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
edition = "2021"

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
        'Macro selalu lebih cepat saat dijalankan',
        'Macro menerima potongan kode dan mengembangkannya sebelum kompilasi',
        'Macro tidak bisa menerima argumen',
        'Fungsi tidak bisa dipanggil dari macro',
      ],
      answer: 1,
      explain:
        'Macro bekerja pada tingkat sintaks saat kompilasi. Fungsi bekerja pada nilai saat program berjalan.',
    },
    {
      q: 'Kenapa `($x:expr) => { $x * $x }` salah untuk `kuadrat!(2 + 3)`?',
      options: [
        'Karena `expr` tidak boleh berisi operator',
        'Karena teks diganti apa adanya sehingga menjadi `2 + 3 * 2 + 3`',
        'Karena macro harus memakai `$x:tt`',
        'Karena hasilnya terlalu besar',
      ],
      answer: 1,
      explain:
        'Macro mengganti token tanpa menambahkan tanda kurung. Hasilnya `11`, bukan `25`. Bungkus dengan `{ let n = $x; n * n }`.',
    },
    {
      q: 'Apa arti `$($x:expr),*` pada pola macro?',
      options: [
        'Tepat satu ekspresi',
        'Nol atau lebih ekspresi yang dipisah koma',
        'Sebuah blok kode',
        'Sebuah tipe generik',
      ],
      answer: 1,
      explain:
        '`$( ... )*` berarti pengulangan nol atau lebih, dan `,` adalah pemisahnya. Di sisi kanan, `$( ... )*` mengulang untuk setiap elemen.',
    },
    {
      q: 'Apa yang dimaksud hygiene pada macro?',
      options: [
        'Macro harus ditulis di berkas terpisah',
        'Nama yang dibuat di dalam macro tidak bertabrakan dengan nama di luarnya',
        'Macro otomatis dihapus saat rilis',
        'Macro tidak boleh memakai variabel',
      ],
      answer: 1,
      explain:
        'Hygiene membuat variabel lokal macro terpisah dari lingkup pemanggil, sehingga tidak ada tabrakan nama yang tak terduga.',
    },
    {
      q: 'Kenapa derive macro harus berada di crate terpisah?',
      options: [
        'Karena crate biasa tidak boleh berisi banyak berkas',
        'Karena crate proc-macro harus dideklarasikan `proc-macro = true` dan hanya boleh mengekspor macro',
        'Karena derive macro butuh `async`',
        'Karena Rust tidak mendukung derive buatan sendiri',
      ],
      answer: 1,
      explain:
        'Crate bertipe `proc-macro` dijalankan oleh compiler dan dibatasi hanya mengekspor macro, jadi ia harus crate tersendiri.',
    },
    {
      q: 'Kapan sebaiknya TIDAK memakai macro?',
      options: [
        'Saat jumlah argumen berubah-ubah',
        'Saat butuh sintaks khusus yang tidak bisa ditulis fungsi',
        'Saat sebuah fungsi biasa sudah cukup mengerjakan hal yang sama',
        'Saat membuat derive untuk banyak struct',
      ],
      answer: 2,
      explain:
        'Macro mengorbankan keterbacaan dan pesan error yang jelas. Kalau fungsi atau trait bisa, pilih itu.',
    },
  ],
}
