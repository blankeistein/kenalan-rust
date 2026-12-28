import type { Chapter } from './types'

export const ch08: Chapter = {
  number: 8,
  slug: 'generik-trait',
  title: 'Generik, Trait, dan Lifetime',
  subtitle: 'Menulis kode yang bisa dipakai ulang tanpa mengorbankan performa atau keamanan tipe.',
  summary: 'Fungsi & struct generik, trait dengan default method, trait bounds, impl Trait, dan lifetime.',
  minutes: 40,
  level: 'Mahir',
  goals: [
    'Menulis fungsi dan struct generik dengan batasan (bound) yang tepat.',
    'Mendefinisikan trait, memberi default method, dan mengimplementasikannya untuk tipe sendiri.',
    'Memilih antara `impl Trait`, bound generik, dan `dyn Trait`.',
    'Membaca anotasi lifetime dan menulis fungsi yang mengembalikan reference.',
  ],
  blocks: [
    {
      kind: 'p',
      text: 'Generik memungkinkan satu definisi dipakai untuk banyak tipe. Berbeda dengan bahasa berjalan dinamis, Rust memakai **monomorphization**: compiler menghasilkan versi khusus untuk setiap tipe konkret, sehingga tidak ada biaya runtime — tetapi ukuran binary bisa bertambah.',
    },
    { kind: 'h', text: 'Fungsi generik' },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn terbesar<T: PartialOrd + Copy>(a: T, b: T) -> T {
    if a > b {
        a
    } else {
        b
    }
}

fn main() {
    println!("{}", terbesar(3, 9));
    println!("{}", terbesar(2.5, 1.5));
    println!("{}", terbesar("apel", "jeruk"));
    println!("{}", terbesar('a', 'z'));
}`,
      output: `9
2.5
jeruk
z`,
    },
    {
      kind: 'p',
      text: 'Tanpa bound `PartialOrd + Copy`, compiler tidak tahu apakah `T` bisa dibandingkan atau disalin. Bound adalah kontrak: "T boleh apa saja, asalkan memenuhi ini".',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `#[derive(Debug)]
struct Titik<T> {
    x: T,
    y: T,
}

impl<T: std::fmt::Display> Titik<T> {
    fn tampilkan(&self) {
        println!("({:.1}, {:.1})", self.x, self.y);
    }
}

impl Titik<f64> {
    fn jarak_ke_nol(&self) -> f64 {
        (self.x * self.x + self.y * self.y).sqrt()
    }
}

fn main() {
    let bulat = Titik { x: 3, y: 4 };
    let pecahan = Titik { x: 3.0, y: 4.0 };

    bulat.tampilkan();
    pecahan.tampilkan();
    println!("jarak = {}", pecahan.jarak_ke_nol());
}`,
      output: `(3, 4)
(3.0, 4.0)
jarak = 5`,
    },
    {
      kind: 'callout',
      tone: 'info',
      title: 'impl bersyarat',
      text: 'Blok `impl<T: Bound>` hanya berlaku untuk tipe yang memenuhi bound. Ini cara menambahkan method khusus, misalnya `Titik<f64>` punya perhitungan jarak sedangkan `Titik<i32>` tidak.',
    },
    { kind: 'h', text: 'Trait' },
    {
      kind: 'p',
      text: 'Trait adalah kumpulan method yang bisa diimplementasikan tipe mana pun — mirip interface, tetapi boleh punya implementasi default dan method statis.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `trait Suara {
    fn bunyi(&self) -> String;

    // default method, boleh dipakai tanpa ditulis ulang
    fn perkenalan(&self) -> String {
        format!("Aku bersuara \\"{}\\"", self.bunyi())
    }
}

struct Kucing;
struct Anjing;

impl Suara for Kucing {
    fn bunyi(&self) -> String {
        String::from("meong")
    }
}

impl Suara for Anjing {
    fn bunyi(&self) -> String {
        String::from("guk guk")
    }

    fn perkenalan(&self) -> String {
        String::from("Halo, aku anjing penjaga!")
    }
}

fn main() {
    println!("{}", Kucing.perkenalan());
    println!("{}", Anjing.perkenalan());
}`,
      output: `Aku bersuara "meong"
Halo, aku anjing penjaga!`,
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use std::fmt;

trait Luas {
    fn luas(&self) -> f64;
}

struct Persegi(f64);
struct Lingkaran(f64);

impl Luas for Persegi {
    fn luas(&self) -> f64 {
        self.0 * self.0
    }
}

impl Luas for Lingkaran {
    fn luas(&self) -> f64 {
        std::f64::consts::PI * self.0 * self.0
    }
}

impl fmt::Display for Persegi {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "Persegi(sisi={})", self.0)
    }
}

fn total_luas<T: Luas>(bentuk: &[T]) -> f64 {
    bentuk.iter().map(|b| b.luas()).sum()
}

fn main() {
    let kotak = vec![Persegi(2.0), Persegi(3.0)];
    println!("total = {}", total_luas(&kotak));
    println!("{}", Persegi(4.0));
}`,
      output: `total = 13
Persegi(sisi=4)`,
    },
    { kind: 'h', text: 'Tiga cara memakai trait' },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `trait Ringkas {
    fn ringkas(&self) -> String;
}

impl Ringkas for i32 {
    fn ringkas(&self) -> String {
        format!("int:{self}")
    }
}

// 1. impl Trait pada parameter (generik, monomorphized)
fn cetak_a(x: impl Ringkas) {
    println!("A: {}", x.ringkas());
}

// 2. bound generik eksplisit
fn cetak_b<T: Ringkas>(x: T) {
    println!("B: {}", x.ringkas());
}

// 3. trait object (dynamic dispatch)
fn cetak_c(x: &dyn Ringkas) {
    println!("C: {}", x.ringkas());
}

// T: Trait + Trait + lifetime
fn cetak_d<T>(x: T)
where
    T: Ringkas + std::fmt::Debug,
{
    println!("D: {} ({x:?})", x.ringkas());
}

fn main() {
    cetak_a(1);
    cetak_b(2);
    cetak_c(&3);
    cetak_d(4);
}`,
      output: `A: int:1
B: int:2
C: int:3
D: int:4 (4)`,
    },
    {
      kind: 'table',
      head: ['Bentuk', 'Dispatch', 'Kapan dipakai'],
      rows: [
        ['`impl Trait`', 'Statis (monomorphized)', 'API sederhana dengan satu tipe konkret per pemanggilan'],
        ['`<T: Trait>`', 'Statis', 'Butuh bound kompleks, banyak tipe, atau `where`'],
        ['`&dyn Trait` / `Box<dyn Trait>`', 'Dinamis (vtable)', 'Koleksi heterogen atau ukuran tipe tak diketahui'],
      ],
    },
    {
      kind: 'p',
      text: '`impl Trait` juga bisa dipakai sebagai tipe kembalian, misalnya untuk mengembalikan closure atau iterator tanpa menuliskan tipe panjangnya:',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn kelipatan_tiga(maks: u32) -> impl Iterator<Item = u32> {
    (0..=maks).filter(|n| n % 3 == 0)
}

fn main() {
    let hasil: Vec<u32> = kelipatan_tiga(20).collect();
    println!("{hasil:?}");
}`,
      output: `[0, 3, 6, 9, 12, 15, 18]`,
    },
    {
      kind: 'p',
      text: 'Trait dari std juga bisa diimplementasikan untuk tipe sendiri, misalnya `Add` agar operator `+` bekerja.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use std::ops::Add;

#[derive(Debug, Copy, Clone, PartialEq)]
struct Vektor2 {
    x: f64,
    y: f64,
}

impl Add for Vektor2 {
    type Output = Vektor2;

    fn add(self, lain: Vektor2) -> Vektor2 {
        Vektor2 {
            x: self.x + lain.x,
            y: self.y + lain.y,
        }
    }
}

fn main() {
    let a = Vektor2 { x: 1.0, y: 2.0 };
    let b = Vektor2 { x: 3.0, y: 4.0 };
    println!("{:?}", a + b);
}`,
      output: `Vektor2 { x: 4.0, y: 6.0 }`,
    },
    { kind: 'h', text: 'Lifetime' },
    {
      kind: 'p',
      text: 'Lifetime adalah anotasi yang memberi tahu compiler berapa lama sebuah reference valid. Sebagian besar waktu compiler menyimpulkannya sendiri (**lifetime elision**). Kamu hanya perlu menulisnya ketika ada lebih dari satu reference dan hubungannya ambigu.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `// 'a berarti: reference yang dikembalikan hidup paling lama
// selama kedua input masih hidup.
fn terpanjang<'a>(x: &'a str, y: &'a str) -> &'a str {
    if x.len() >= y.len() {
        x
    } else {
        y
    }
}

fn main() {
    let a = String::from("pendek");
    let b = String::from("jauh lebih panjang");

    let hasil = terpanjang(&a, &b);
    println!("terpanjang: {hasil}");
}`,
      output: `terpanjang: jauh lebih panjang`,
    },
    {
      kind: 'callout',
      tone: 'info',
      title: 'Lifetime tidak memperpanjang umur data',
      text: 'Anotasi hanya mendeskripsikan hubungan. Jika datanya dibuang, reference tetap tidak boleh dipakai. Lifetime adalah dokumentasi yang diperiksa compiler, bukan mekanisme perpanjangan hidup.',
    },
    {
      kind: 'p',
      text: 'Struct yang menyimpan reference juga perlu parameter lifetime:',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `struct Kutipan<'a> {
    teks: &'a str,
    sumber: &'a str,
}

impl<'a> Kutipan<'a> {
    fn baru(teks: &'a str, sumber: &'a str) -> Self {
        Kutipan { teks, sumber }
    }

    fn format(&self) -> String {
        format!("\\"{}\\" — {}", self.teks, self.sumber)
    }
}

fn main() {
    let kalimat = String::from("Kejelasan lebih penting daripada kepintaran.");
    let k = Kutipan::baru(&kalimat, "Buku Catatan");
    println!("{}", k.format());
}`,
      output: `"Kejelasan lebih penting daripada kepintaran." — Buku Catatan`,
    },
    {
      kind: 'p',
      text: 'Tiga aturan elision: setiap parameter reference mendapat lifetime sendiri; jika ada tepat satu parameter reference, semua output memakai lifetime itu; jika ada `&self` atau `&mut self`, output memakai lifetime `self`.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `// Elision: output terikat ke &self, jadi tidak perlu anotasi
struct Teks<'a> {
    isi: &'a str,
}

impl<'a> Teks<'a> {
    fn awal(&self) -> &str {
        let pos = self.isi.find(' ').unwrap_or(self.isi.len());
        &self.isi[..pos]
    }
}

fn main() {
    let t = Teks { isi: "Rust tanpa rasa takut" };
    println!("{}", t.awal());
}`,
      output: `Rust`,
    },
    {
      kind: 'p',
      text: '`\'static` berarti reference hidup selama program berjalan. Literal string bertipe `&\'static str`. Jangan pakai `\'static` sebagai jalan pintas untuk menyingkirkan error lifetime — biasanya itu tanda data terlalu sering dipinjam.',
    },
    {
      kind: 'exercise',
      title: 'Latihan 1 — Trait `Ringkasan`',
      prompt:
        'Buat trait `Ringkasan` dengan method `ringkas(&self) -> String` dan default method `kartu(&self) -> String` yang mengembalikan `"[ringkas] " + ringkas()`. Implementasikan untuk `struct Artikel { judul: String, penulis: String }` yang merangkum menjadi `"judul oleh penulis"`. Cetak kartu untuk satu artikel.',
      lang: 'rust',
      solution: `trait Ringkasan {
    fn ringkas(&self) -> String;

    fn kartu(&self) -> String {
        format!("[ringkas] {}", self.ringkas())
    }
}

struct Artikel {
    judul: String,
    penulis: String,
}

impl Ringkasan for Artikel {
    fn ringkas(&self) -> String {
        format!("{} oleh {}", self.judul, self.penulis)
    }
}

fn main() {
    let a = Artikel {
        judul: String::from("Rust untuk pemula"),
        penulis: String::from("Ayu"),
    };
    println!("{}", a.kartu());
}`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 2 — Trait sendiri untuk dua tipe',
      prompt:
        'Buat trait `Ringkasan` dengan method `ringkas(&self) -> String`. Implementasikan untuk `Buku` dan `Film`, lalu tulis fungsi generik yang mencetak ringkasan apa pun yang mengimplementasikan trait itu.',
      lang: 'rust',
      solution: `trait Ringkasan {
    fn ringkas(&self) -> String;
}

struct Buku {
    judul: String,
    halaman: u32,
}

struct Film {
    judul: String,
    menit: u32,
}

impl Ringkasan for Buku {
    fn ringkas(&self) -> String {
        format!("{} ({} halaman)", self.judul, self.halaman)
    }
}

impl Ringkasan for Film {
    fn ringkas(&self) -> String {
        format!("{} ({} menit)", self.judul, self.menit)
    }
}

fn cetak<T: Ringkasan>(item: &T) {
    println!("{}", item.ringkas());
}

fn main() {
    cetak(&Buku { judul: "Rust in Action".into(), halaman: 456 });
    cetak(&Film { judul: "Rust Film".into(), menit: 92 });
}`,
    },
  ],
  quiz: [
    {
      q: 'Apa arti bound `<T: PartialOrd>`?',
      options: [
        'T harus salah satu tipe angka bawaan seperti `i32` atau `f64`',
        'T boleh tipe apa pun, asalkan nilainya bisa dibandingkan dengan `<` dan `>`',
        'T boleh diurutkan sebagian, tetapi tidak bisa dibandingkan langsung',
        'T harus berupa reference supaya nilainya tidak berpindah',
      ],
      answer: 1,
      explain:
        'Bound menyatakan persyaratan trait. `PartialOrd` memberi kemampuan membandingkan, sehingga operator perbandingan sah dipakai pada `T`.',
    },
    {
      q: 'Apa keuntungan `impl Trait` pada parameter dibanding `&dyn Trait`?',
      options: [
        'Tidak lewat vtable, jadi panggilannya bisa di-inline',
        'Bisa menyimpan tipe yang berbeda-beda dalam satu `Vec`',
        'Menghasilkan biner lebih kecil karena kodenya hanya satu salinan',
        'Tipenya bisa dipilih saat runtime tanpa mengompilasi ulang',
      ],
      answer: 0,
      explain:
        'Dispatch statis menghasilkan kode khusus per tipe sehingga bisa dioptimasi. `dyn Trait` memakai vtable dan dibutuhkan untuk koleksi heterogen.',
    },
    {
      q: 'Apa fungsi anotasi `<\'a>` pada `fn terpanjang<\'a>(x: &\'a str, y: &\'a str) -> &\'a str`?',
      options: [
        'Memperpanjang umur `x` dan `y` supaya cukup sampai fungsi selesai',
        'Memberi tahu compiler bahwa hasilnya meminjam dari `x` atau `y`',
        'Menyimpan hasilnya di memori statis selama program berjalan',
        'Memaksa `x` dan `y` berasal dari variabel yang sama',
      ],
      answer: 1,
      explain:
        'Anotasi hanya menjelaskan hubungan umur. Compiler memakai itu untuk memastikan reference hasil tidak dipakai setelah data sumbernya dibuang.',
    },
    {
      q: 'Kapan lifetime biasanya tidak perlu ditulis?',
      options: [
        'Saat fungsinya `pub`, karena pemanggil yang akan menentukannya',
        'Saat aturan elision bisa menyimpulkannya, misalnya hanya ada satu input reference',
        'Saat semua reference dipakai di fungsi `main` saja',
        'Saat struct menyimpan reference sebagai field-nya',
      ],
      answer: 1,
      explain:
        'Aturan elision menutup kasus umum: satu input reference, atau `&self` yang menentukan umur output.',
    },
    {
      q: 'Apa itu monomorfisasi pada fungsi generic?',
      options: [
        'Compiler membuat satu salinan fungsi untuk tiap tipe yang dipakai',
        'Compiler mengubah semua tipe generic menjadi `Box<dyn Trait>`',
        'Fungsi generic disimpan sekali dan tipenya diperiksa saat runtime',
        'Compiler menolak pemanggilan dengan lebih dari satu tipe konkret',
      ],
      answer: 0,
      explain:
        'Monomorfisasi menghasilkan kode khusus per tipe, sehingga cepat tetapi menambah ukuran biner.',
    },
    {
      q: 'Kenapa `fn terbesar<T>(a: T, b: T) -> T { if a > b { a } else { b } }` ditolak compiler?',
      options: [
        'Karena belum ada jaminan bahwa `T` bisa dibandingkan',
        'Karena `a` dan `b` harus berupa reference supaya bisa dibandingkan',
        'Karena fungsi generic tidak boleh mengembalikan `T`',
        'Karena `if` tidak bisa dipakai sebagai nilai kembalian',
      ],
      answer: 0,
      explain:
        'Operator `>` berasal dari trait `PartialOrd`. Tulis bound-nya, `fn terbesar<T: PartialOrd>(...)`, supaya compiler tahu setiap `T` yang dipakai memang bisa dibandingkan.',
    },
  ],
}
