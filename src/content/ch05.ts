import type { Chapter } from './types'

export const ch05: Chapter = {
  number: 5,
  slug: 'struct-enum',
  title: 'Struct, Enum, dan Implementasi',
  subtitle: 'Membentuk tipe data sendiri, memberi perilaku lewat impl, dan memakai Option.',
  summary: 'Struct, method & self, associated function, enum berisi data, Option, dan derive.',
  minutes: 32,
  level: 'Menengah',
  goals: [
    'Mendefinisikan struct dan membuat instance dengan berbagai cara.',
    'Menulis method dengan `&self`, `&mut self`, dan `self`, serta associated function.',
    'Membuat enum yang membawa data dan memprosesnya dengan match.',
    'Mengganti null dengan `Option<T>` dan memakai method pembantunya.',
  ],
  blocks: [
    {
      kind: 'p',
      text: 'Rust tidak punya class. Sebagai gantinya: **struct** untuk data, **impl** untuk perilaku, dan **trait** (bab [[bab:generik-trait]]) untuk antarmuka bersama. Pemisahan ini membuat data dan perilaku bisa dilihat terpisah.',
    },
    { kind: 'h', text: 'Mendefinisikan struct' },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `struct Pengguna {
    aktif: bool,
    nama: String,
    email: String,
    umur: u8,
}

fn main() {
    let mut u = Pengguna {
        nama: String::from("Ayu"),
        email: String::from("ayu@contoh.id"),
        umur: 27,
        aktif: true,
    };

    u.umur = 28;
    println!("{} ({}) aktif: {}", u.nama, u.email, u.aktif);
}`,
      output: `Ayu (ayu@contoh.id) aktif: true`,
    },
    {
      kind: 'p',
      text: 'Ada dua cara ringkas membuat instance. **Field init shorthand** memakai nama variabel yang sama dengan nama field, sedangkan **struct update syntax** `..` menyalin sisa field dari instance lain.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `#[derive(Debug, Clone)]
struct Pengguna {
    nama: String,
    email: String,
    umur: u8,
}

fn main() {
    let nama = String::from("Bima");
    let email = String::from("bima@contoh.id");

    let bima = Pengguna {
        nama,  // shorthand
        email, // shorthand
        umur: 30,
    };

    let bima_baru = Pengguna {
        umur: 31,
        ..bima.clone()
    };

    println!("{bima:?}");
    println!("{bima_baru:?}");
}`,
      output: `Pengguna { nama: "Bima", email: "bima@contoh.id", umur: 30 }
Pengguna { nama: "Bima", email: "bima@contoh.id", umur: 31 }`,
    },
    {
      kind: 'callout',
      tone: 'warn',
      title: '`..bima` memindahkan field String',
      text: 'Struct update syntax memindahkan field yang tidak disebutkan. Jika struct tidak Clone, `..bima` akan membuat `bima` tidak bisa dipakai lagi untuk field String-nya.',
    },
    {
      kind: 'p',
      text: 'Ada juga **tuple struct** (field tanpa nama) dan **unit struct** (tanpa field, sering dipakai sebagai penanda trait).',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `struct Warna(u8, u8, u8);
struct Meter(f64);
struct Penanda;

fn main() {
    let merah = Warna(220, 40, 40);
    let tinggi = Meter(1.75);

    println!("merah = ({}, {}, {})", merah.0, merah.1, merah.2);
    println!("tinggi = {} m", tinggi.0);
    let _ = Penanda;
}`,
      output: `merah = (220, 40, 40)
tinggi = 1.75 m`,
    },
    { kind: 'h', text: 'Method dan impl' },
    {
      kind: 'p',
      text: 'Method didefinisikan di blok `impl` dan parameter pertamanya adalah bentuk `self`: `&self` untuk membaca, `&mut self` untuk mengubah, dan `self` untuk mengonsumsi instance.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `#[derive(Debug)]
struct Persegi {
    sisi: f64,
}

impl Persegi {
    // associated function: tidak punya self, dipanggil lewat Nama::fungsi
    fn baru(sisi: f64) -> Self {
        Persegi { sisi }
    }

    fn luas(&self) -> f64 {
        self.sisi * self.sisi
    }

    fn keliling(&self) -> f64 {
        self.sisi * 4.0
    }

    fn perbesar(&mut self, tambahan: f64) {
        self.sisi += tambahan;
    }

    fn konsumsi(self) -> f64 {
        self.sisi
    }
}

fn main() {
    let mut p = Persegi::baru(3.0);
    println!("luas = {}, keliling = {}", p.luas(), p.keliling());

    p.perbesar(1.0);
    println!("sesudah diperbesar: {p:?}");

    println!("dikonsumsi: {}", p.konsumsi());
}`,
      output: `luas = 9, keliling = 12
sesudah diperbesar: Persegi { sisi: 4.0 }
dikonsumsi: 4`,
    },
    {
      kind: 'p',
      text: '`Self` adalah alias untuk tipe yang sedang di-impl. Konvensi Rust: konstruktor bernama `new` atau nama deskriptif lain, bukan nama tipe.',
    },
    { kind: 'h', text: 'Enum: satu tipe, banyak bentuk' },
    {
      kind: 'p',
      text: 'Enum Rust jauh lebih kuat daripada enum di banyak bahasa: setiap varian bisa membawa data berbeda.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `#[derive(Debug)]
enum Bentuk {
    Lingkaran { jari: f64 },
    PersegiPanjang(f64, f64),
    Titik,
}

impl Bentuk {
    fn luas(&self) -> f64 {
        match self {
            Bentuk::Lingkaran { jari } => std::f64::consts::PI * jari * jari,
            Bentuk::PersegiPanjang(p, l) => p * l,
            Bentuk::Titik => 0.0,
        }
    }

    fn nama(&self) -> &'static str {
        match self {
            Bentuk::Lingkaran { .. } => "lingkaran",
            Bentuk::PersegiPanjang(..) => "persegi panjang",
            Bentuk::Titik => "titik",
        }
    }
}

fn main() {
    let daftar = vec![
        Bentuk::Lingkaran { jari: 2.0 },
        Bentuk::PersegiPanjang(4.0, 2.5),
        Bentuk::Titik,
    ];

    for b in &daftar {
        println!("{} luas = {:.2}", b.nama(), b.luas());
    }
}`,
      output: `lingkaran luas = 12.57
persegi panjang luas = 10.00
titik luas = 0.00`,
    },
    { kind: 'h', text: 'Option: pengganti null' },
    {
      kind: 'p',
      text: 'Rust tidak punya `null`. Nilai yang mungkin tidak ada direpresentasikan sebagai `Option<T>`, enum bawaan dengan dua varian: `Some(T)` dan `None`. Compiler memaksa kamu menangani `None` sebelum mengakses nilainya.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn cari_pengguna(id: u32) -> Option<String> {
    match id {
        1 => Some(String::from("Ayu")),
        2 => Some(String::from("Bima")),
        _ => None,
    }
}

fn main() {
    // 1. match eksplisit
    match cari_pengguna(2) {
        Some(nama) => println!("ditemukan: {nama}"),
        None => println!("tidak ada"),
    }

    // 2. method pembantu
    let p = cari_pengguna(9);
    println!("ada? {}", p.is_some());
    println!("nilai: {:?}", p);
    println!("panjang nama: {:?}", p.as_ref().map(|n| n.len()));
    println!("atau default: {}", p.unwrap_or_else(|| String::from("tamu")));
}`,
      output: `ditemukan: Bima
ada? false
nilai: None
panjang nama: None
atau default: tamu`,
    },
    {
      kind: 'table',
      head: ['Method', 'Hasil'],
      rows: [
        ['`is_some()` / `is_none()`', 'Cek tanpa mengambil nilai'],
        ['`unwrap_or(v)`', 'Ambil nilai atau pakai default `v`'],
        ['`map(f)`', 'Ubah isi jika `Some`, tetap `None` jika kosong'],
        ['`ok_or(e)`', 'Konversi `Option` menjadi `Result`'],
        ['`?` pada `Option`', 'Langsung return `None` bila kosong'],
      ],
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn inisial(nama: &str) -> Option<char> {
    let pertama = nama.chars().next()?; // None otomatis bila kosong
    Some(pertama.to_ascii_uppercase())
}

fn main() {
    println!("{:?}", inisial("dewi"));
    println!("{:?}", inisial(""));
}`,
      output: `Some('D')
None`,
    },
    { kind: 'h', text: 'derive: perilaku otomatis' },
    {
      kind: 'p',
      text: 'Alih-alih menulis implementasi membosankan, `#[derive(...)]` meminta compiler menghasilkannya. Yang paling sering: `Debug`, `Clone`, `PartialEq`, `Eq`, `Hash`, `Default`.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `#[derive(Debug, Clone, Default, PartialEq)]
struct Konfigurasi {
    host: String,
    port: u16,
}

fn main() {
    let a = Konfigurasi::default();
    let mut b = a.clone();
    b.port = 8080;

    println!("default = {a:?}");
    println!("b = {b:?}");
    println!("sama? {}", a == b);
    println!("debug pretty:\\n{a:#?}");
}`,
      output: `default = Konfigurasi { host: "", port: 0 }
b = Konfigurasi { host: "", port: 8080 }
sama? false
debug pretty:
Konfigurasi {
    host: "",
    port: 0,
}`,
    },
    {
      kind: 'p',
      text: 'Untuk mencetak dengan `{}` (bukan `{:?}`), implementasikan `Display` secara manual:',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use std::fmt;

struct Suhu(f64);

impl fmt::Display for Suhu {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{:.1}°C", self.0)
    }
}

fn main() {
    let s = Suhu(36.56);
    println!("suhu tubuh: {s}");
    println!("kutip: \\"{s}\\"");
}`,
      output: `suhu tubuh: 36.6°C
kutip: "36.6°C"`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 1 — Inventaris sederhana',
      prompt:
        'Buat `struct Barang { nama: String, harga: u32, stok: u32 }` dengan method `nilai_total(&self) -> u32` dan `tersedia(&self) -> bool` (stok > 0). Buat `Vec<Barang>` berisi tiga barang, cetak barang yang tersedia beserta total nilainya.',
      lang: 'rust',
      solution: `struct Barang {
    nama: String,
    harga: u32,
    stok: u32,
}

impl Barang {
    fn nilai_total(&self) -> u32 {
        self.harga * self.stok
    }

    fn tersedia(&self) -> bool {
        self.stok > 0
    }
}

fn main() {
    let daftar = vec![
        Barang { nama: String::from("Keyboard"), harga: 450_000, stok: 3 },
        Barang { nama: String::from("Mouse"), harga: 150_000, stok: 0 },
        Barang { nama: String::from("Monitor"), harga: 2_100_000, stok: 2 },
    ];

    let mut total = 0;
    for b in daftar.iter().filter(|b| b.tersedia()) {
        println!("{} — Rp{}", b.nama, b.nilai_total());
        total += b.nilai_total();
    }
    println!("total nilai stok: Rp{total}");
}`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 2 — Enum dengan data',
      prompt:
        'Buat enum `Bentuk` dengan varian `Persegi { sisi: f64 }` dan `Lingkaran { jari: f64 }`, lalu fungsi `luas` yang mengembalikan nilai luas lewat `match`.',
      lang: 'rust',
      solution: `enum Bentuk {
    Persegi { sisi: f64 },
    Lingkaran { jari: f64 },
}

fn luas(b: &Bentuk) -> f64 {
    match b {
        Bentuk::Persegi { sisi } => sisi * sisi,
        Bentuk::Lingkaran { jari } => 3.141_59 * jari * jari,
    }
}

fn main() {
    let daftar = [
        Bentuk::Persegi { sisi: 2.0 },
        Bentuk::Lingkaran { jari: 1.0 },
    ];
    for b in &daftar {
        println!("{:.2}", luas(b));
    }
}`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 3 — Enum dengan data dan method luas',
      prompt:
        'Buat `enum Bentuk` dengan varian `Persegi { sisi }`, `Lingkaran { jari }`, dan `Segitiga { alas, tinggi }` bertipe `f64`, turunkan `Debug`, lalu implementasikan `fn luas(&self) -> f64`. Simpan ketiganya dalam array, iterasi dengan `&daftar`, dan cetak `{b:?} -> {luas:.2}`.',
      lang: 'rust',
      solution: `#[derive(Debug)]
enum Bentuk {
    Persegi { sisi: f64 },
    Lingkaran { jari: f64 },
    Segitiga { alas: f64, tinggi: f64 },
}

impl Bentuk {
    fn luas(&self) -> f64 {
        match self {
            Bentuk::Persegi { sisi } => sisi * sisi,
            Bentuk::Lingkaran { jari } => 3.141_59 * jari * jari,
            Bentuk::Segitiga { alas, tinggi } => alas * tinggi / 2.0,
        }
    }
}

fn main() {
    let daftar = [
        Bentuk::Persegi { sisi: 3.0 },
        Bentuk::Lingkaran { jari: 1.0 },
        Bentuk::Segitiga { alas: 4.0, tinggi: 5.0 },
    ];
    for b in &daftar {
        println!("{b:?} -> {:.2}", b.luas());
    }
}`,
    },
  ],
  quiz: [
    {
      q: 'Apa perbedaan `&self` dan `self` sebagai parameter method?',
      options: [
        '`&self` menyalin instance, `self` memakai instance aslinya',
        '`&self` hanya meminjam instance, sedangkan `self` mengambil alih kepemilikannya',
        '`&self` boleh mengubah field, sedangkan `self` hanya membaca',
        '`&self` untuk struct di stack, `self` untuk struct di heap',
      ],
      answer: 1,
      explain:
        '`&self` hanya meminjam sehingga instance masih bisa dipakai setelah pemanggilan. `self` mengonsumsi nilai, umum untuk builder atau konversi.',
    },
    {
      q: 'Bagaimana `Option<T>` mencegah null pointer?',
      options: [
        'Dengan memeriksa alamat memori setiap kali nilainya dibaca',
        'Dengan mewajibkan `None` ditangani sebelum nilainya bisa dipakai',
        'Dengan mengisi nilai kosong memakai bawaan dari tipenya',
        'Dengan menghentikan program begitu nilainya kosong',
      ],
      answer: 1,
      explain:
        'Tidak ada null di Rust. Untuk mendapat `T`, kamu harus menangani dua variannya — lewat match, if let, atau method seperti `unwrap_or`.',
    },
    {
      q: 'Apa itu associated function?',
      options: [
        'Fungsi di blok impl yang tidak menerima `self`, misalnya `String::new`',
        'Fungsi di luar blok impl yang menerima struct sebagai parameter',
        'Method yang dibuat otomatis oleh `#[derive(...)]`',
        'Method yang menerima `&mut self` dan mengubah instance',
      ],
      answer: 0,
      explain:
        'Associated function dipanggil lewat `Tipe::fungsi()`, misalnya `String::from`. Ia tidak butuh instance.',
    },
    {
      q: 'Apa efek `#[derive(Debug)]`?',
      options: [
        'Membuat struct bisa dicetak dengan `{:?}`',
        'Membuat struct bisa dicetak dengan `{}`',
        'Mencetak isi struct otomatis setiap kali berubah',
        'Membuat struct bisa dibandingkan dengan `==`',
      ],
      answer: 0,
      explain:
        '`Debug` menghasilkan implementasi trait Debug, sehingga `println!("{:?}", x)` dan `{x:#?}` bisa dipakai.',
    },
    {
      q: 'Parameter apa yang dibutuhkan method yang mengubah field, tetapi instance-nya masih dipakai setelah itu?',
      options: ['`&self`', '`&mut self`', '`mut self`', '`self`'],
      answer: 1,
      explain:
        '`&mut self` meminjam instance secara mutable, jadi field-nya bisa diubah dan pemanggil tetap memilikinya. `self` dan `mut self` mengambil alih instance, sedangkan `&self` hanya boleh membaca.',
    },
    {
      q: 'Kenapa `Option<T>` lebih disukai daripada nilai `null`?',
      options: [
        'Karena compiler memastikan kemungkinan nilai kosong ditangani sebelum dipakai',
        'Karena `Option<T>` selalu memakai memori lebih sedikit',
        'Karena `null` di Rust hanya boleh dipakai di kode `unsafe` dan lambat',
        'Karena `Option<T>` otomatis mengganti nilai kosong dengan nilai bawaan',
      ],
      answer: 0,
      explain:
        '`Option` memaksa `match` atau `?` sebelum nilainya dipakai, sehingga null dereference tidak mungkin terjadi.',
    },
  ],
}
