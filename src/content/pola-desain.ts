import type { Chapter } from './types'

export const chPolaDesain: Chapter = {
  number: 19,
  slug: 'pola-desain',
  title: 'Trait Object dan Pola Desain Rust',
  subtitle: 'Menyusun kode besar: dispatch dinamis, newtype, builder, type state, dan state machine dengan enum.',
  summary:
    'dyn Trait vs generic, newtype, builder, strategy lewat trait, type state dengan PhantomData, dan kapan pola justru merugikan.',
  minutes: 36,
  level: 'Mahir',
  goals: [
    'Memilih antara generic (monomorfisasi) dan `dyn Trait` (dispatch dinamis) dengan alasan yang jelas.',
    'Memakai newtype untuk menambah makna dan keamanan tipe tanpa biaya runtime.',
    'Menulis builder yang memvalidasi input di `build()`.',
    'Memakai type state supaya urutan pemanggilan diperiksa compiler.',
  ],
  blocks: [
    {
      kind: 'p',
      text: 'Rust tidak punya class dan inheritance, jadi pola desain di sini berbentuk trait, generic, dan enum. Yang penting bukan menghafal nama pola, tetapi tahu biaya masing-masing pilihan: waktu kompilasi, ukuran biner, dan kejelasan bagi pembaca.',
    },
    { kind: 'h', text: 'dyn Trait vs generic: dua cara memanggil method' },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `trait Bentuk {
    fn luas(&self) -> f64;
    fn nama(&self) -> &str;
}

struct Persegi {
    sisi: f64,
}

struct Lingkaran {
    jari: f64,
}

impl Bentuk for Persegi {
    fn luas(&self) -> f64 {
        self.sisi * self.sisi
    }
    fn nama(&self) -> &str {
        "persegi"
    }
}

impl Bentuk for Lingkaran {
    fn luas(&self) -> f64 {
        3.141_59 * self.jari * self.jari
    }
    fn nama(&self) -> &str {
        "lingkaran"
    }
}

fn main() {
    let daftar: Vec<Box<dyn Bentuk>> = vec![
        Box::new(Persegi { sisi: 3.0 }),
        Box::new(Lingkaran { jari: 1.0 }),
    ];
    for b in &daftar {
        println!("{}: {:.2}", b.nama(), b.luas());
    }
}`,
      output: 'persegi: 9.00\nlingkaran: 3.14',
    },
    {
      kind: 'p',
      text: '`Vec<Box<dyn Bentuk>>` bisa menampung tipe berbeda dalam satu koleksi karena setiap elemen memakai pointer ke vtable. Versi generic `fn luas<T: Bentuk>(b: &T)` lebih cepat (inline, tanpa pointer) tetapi setiap tipe menghasilkan salinan fungsi sendiri di biner.',
    },
    {
      kind: 'table',
      head: ['', 'Generic `<T: Trait>`', '`dyn Trait`'],
      rows: [
        ['Kecepatan panggil', 'Secepat panggilan biasa, bisa inline', 'Satu lompatan lewat vtable'],
        ['Ukuran biner', 'Bertambah per tipe', 'Satu salinan kode'],
        ['Koleksi campuran', 'Tidak bisa', 'Bisa'],
        ['Kapan dipilih', 'Tipe diketahui saat kompilasi', 'Tipe dipilih saat runtime, plugin, koleksi heterogen'],
      ],
    },
    {
      kind: 'callout',
      tone: 'info',
      title: 'Aturan praktis',
      text: 'Mulai dari generic. Pindah ke `dyn Trait` hanya ketika kamu butuh koleksi campuran, ingin mempercepat kompilasi, atau ukuran biner jadi masalah.',
    },
    { kind: 'h', text: 'Newtype: tipe baru tanpa biaya runtime' },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `#[derive(Debug, Clone, Copy, PartialEq)]
struct Meter(f64);

#[derive(Debug, Clone, Copy, PartialEq)]
struct Detik(f64);

impl Meter {
    fn ke_kilometer(self) -> f64 {
        self.0 / 1000.0
    }
}

impl Detik {
    fn ke_menit(self) -> f64 {
        self.0 / 60.0
    }
}

fn main() {
    let jarak = Meter(1500.0);
    let waktu = Detik(120.0);
    println!("{:.2} km", jarak.ke_kilometer());
    println!("{:.2} menit", waktu.ke_menit());
    // Meter(1500.0) + Detik(120.0); // error: tipe berbeda
}`,
      output: '1.50 km\n2.00 menit',
    },
    {
      kind: 'p',
      text: 'Newtype `struct Meter(f64)` tidak menambah memori atau pointer: ukurannya sama dengan `f64`. Yang bertambah hanya keamanan — mencampur meter dan detik menjadi error kompilasi, bukan bug produksi. Newtype juga cara legal mengimplementasikan trait asing untuk tipe asing, misalnya `impl Display for Meter`.',
    },
    { kind: 'h', text: 'Builder untuk banyak parameter opsional' },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `#[derive(Debug)]
struct Koneksi {
    host: String,
    port: u16,
    tls: bool,
}

#[derive(Default)]
struct KoneksiBuilder {
    host: Option<String>,
    port: Option<u16>,
    tls: bool,
}

impl KoneksiBuilder {
    fn host(mut self, host: &str) -> Self {
        self.host = Some(host.to_string());
        self
    }

    fn port(mut self, port: u16) -> Self {
        self.port = Some(port);
        self
    }

    fn tls(mut self) -> Self {
        self.tls = true;
        self
    }

    fn build(self) -> Result<Koneksi, String> {
        let host = self.host.ok_or("host wajib diisi")?;
        Ok(Koneksi {
            host,
            port: self.port.unwrap_or(5432),
            tls: self.tls,
        })
    }
}

fn main() {
    println!("{:?}", KoneksiBuilder::default().host("db.local").build());
    println!(
        "{:?}",
        KoneksiBuilder::default().host("db.local").port(6000).tls().build()
    );
    println!("{:?}", KoneksiBuilder::default().build());
}`,
      output:
        'Ok(Koneksi { host: "db.local", port: 5432, tls: false })\nOk(Koneksi { host: "db.local", port: 6000, tls: true })\nErr("host wajib diisi")',
    },
    {
      kind: 'p',
      text: 'Builder membuat pemanggilan `build()` mudah dibaca dan memusatkan validasi di satu tempat. `self` diambil berdasarkan nilai, jadi builder tidak bisa dipakai dua kali setelah `build()` — pola yang disebut typestate ringan.',
    },
    { kind: 'h', text: 'Strategy: menukar perilaku lewat trait' },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `trait Pajak {
    fn hitung(&self, harga: u64) -> u64;
}

struct Indonesia;
struct Singapura;

impl Pajak for Indonesia {
    fn hitung(&self, harga: u64) -> u64 {
        harga * 11 / 100
    }
}

impl Pajak for Singapura {
    fn hitung(&self, harga: u64) -> u64 {
        harga * 9 / 100
    }
}

fn total(harga: u64, pajak: &dyn Pajak) -> u64 {
    harga + pajak.hitung(harga)
}

fn main() {
    println!("{}", total(100_000, &Indonesia));
    println!("{}", total(100_000, &Singapura));
}`,
      output: '111000\n109000',
    },
    {
      kind: 'p',
      text: 'Ini adalah dependency injection versi Rust: fungsi bergantung pada trait, bukan pada tipe konkret. Saat menulis test, cukup buat `struct PajakNol` yang mengembalikan 0 — tanpa mock framework.',
    },
    { kind: 'h', text: 'Type state: urutan diperiksa compiler' },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use std::marker::PhantomData;

#[derive(Debug)]
struct Pesanan<Status> {
    nomor: u32,
    _status: PhantomData<Status>,
}

#[derive(Debug)]
struct Baru;
#[derive(Debug)]
struct Dibayar;

impl Pesanan<Baru> {
    fn buat(nomor: u32) -> Self {
        Pesanan { nomor, _status: PhantomData }
    }

    fn bayar(self) -> Pesanan<Dibayar> {
        Pesanan { nomor: self.nomor, _status: PhantomData }
    }
}

fn main() {
    let pesanan = Pesanan::buat(7).bayar();
    println!("pesanan nomor {}", pesanan.nomor);
    // Pesanan::buat(8).bayar().bayar(); // error: tidak ada method bayar
}`,
      output: 'pesanan nomor 7',
    },
    {
      kind: 'p',
      text: '`PhantomData<Status>` memberi tahu compiler bahwa struct memakai parameter `Status` walaupun tidak ada field bernama begitu. Method `bayar` hanya ada untuk `Pesanan<Baru>`, jadi memanggilnya dua kali ditolak saat kompilasi — bukan saat runtime.',
    },
    { kind: 'h', text: 'State machine dengan enum' },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `#[derive(Debug, PartialEq)]
enum Unduhan {
    Menunggu,
    Berjalan(u8),
    Selesai,
}

fn langkah(u: Unduhan) -> Unduhan {
    match u {
        Unduhan::Menunggu => Unduhan::Berjalan(0),
        Unduhan::Berjalan(p) if p >= 100 => Unduhan::Selesai,
        Unduhan::Berjalan(p) => Unduhan::Berjalan(p + 50),
        Unduhan::Selesai => Unduhan::Selesai,
    }
}

fn main() {
    let mut u = Unduhan::Menunggu;
    for _ in 0..4 {
        u = langkah(u);
        println!("{u:?}");
    }
}`,
      output: 'Berjalan(0)\nBerjalan(50)\nBerjalan(100)\nSelesai',
    },
    {
      kind: 'p',
      text: 'Enum adalah state machine yang paling sederhana dan paling aman di Rust: setiap transisi adalah satu `match` yang wajib menangani semua cabang. Tidak ada state mustahil seperti "selesai tapi progres 40%" karena datanya hanya ada di varian yang tepat.',
    },
    {
      kind: 'callout',
      tone: 'warn',
      title: 'Kalau salah: pola yang berlebihan',
      text: 'Membuat trait dan builder untuk tipe yang hanya punya satu implementasi dan dua field menambah kode tanpa manfaat. Tulis struct biasa dulu; pola dipakai saat ada dua implementasi nyata atau lebih.',
    },
    {
      kind: 'exercise',
      title: 'Latihan 1 — Newtype untuk ID',
      prompt:
        'Buat `struct UserId(u64)` dan `struct OrderId(u64)` dengan `Display`. Tulis fungsi `ambil_pesanan(id: OrderId)`. Tunjukkan bahwa memanggil `ambil_pesanan(UserId(1))` tidak bisa dikompilasi.',
      lang: 'rust',
      solution: `use std::fmt;

#[derive(Debug, Clone, Copy)]
struct UserId(u64);
#[derive(Debug, Clone, Copy)]
struct OrderId(u64);

impl fmt::Display for UserId {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "user-{}", self.0)
    }
}

impl fmt::Display for OrderId {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "order-{}", self.0)
    }
}

fn ambil_pesanan(id: OrderId) -> String {
    format!("pesanan {id}")
}

fn main() {
    println!("{}", ambil_pesanan(OrderId(42)));
    // ambil_pesanan(UserId(42)); // error: tipe tidak cocok
}`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 2 — Ganti generic ke dyn',
      prompt:
        'Fungsi `fn cetak_semua<T: Bentuk>(data: &[T])` tidak bisa menerima campuran `Persegi` dan `Lingkaran`. Ubah tanda tangannya supaya bisa, tanpa mengubah isi body, lalu jelaskan biaya yang kamu terima.',
      lang: 'rust',
      solution: `trait Bentuk {
    fn luas(&self) -> f64;
}

struct Persegi(f64);
struct Lingkaran(f64);

impl Bentuk for Persegi {
    fn luas(&self) -> f64 {
        self.0 * self.0
    }
}

impl Bentuk for Lingkaran {
    fn luas(&self) -> f64 {
        3.14 * self.0 * self.0
    }
}

fn cetak_semua(data: &[Box<dyn Bentuk>]) {
    for b in data {
        println!("{:.2}", b.luas());
    }
}

fn main() {
    let data: Vec<Box<dyn Bentuk>> = vec![Box::new(Persegi(2.0)), Box::new(Lingkaran(1.0))];
    cetak_semua(&data);
}`,
    },
  ],
  quiz: [
    {
      q: 'Apa keuntungan utama `dyn Trait` dibanding generic?',
      options: [
        'Tipe yang berbeda bisa disimpan dalam satu koleksi, dan kodenya cukup satu salinan',
        'Panggilannya bisa di-inline sehingga lebih cepat daripada generic',
        'Compiler bisa memeriksa semua tipe yang mungkin saat kompilasi',
        'Nilainya tersimpan langsung di stack tanpa penunjuk tambahan',
      ],
      answer: 0,
      explain:
        'Dispatch dinamis memakai pointer ke vtable, jadi satu koleksi bisa berisi banyak tipe dengan satu salinan kode.',
    },
    {
      q: 'Kapan generic lebih baik daripada `dyn Trait`?',
      options: [
        'Saat tipenya sudah diketahui sewaktu kompilasi',
        'Saat koleksinya harus memuat beberapa tipe yang berbeda',
        'Saat ukuran biner harus sekecil mungkin',
        'Saat tipenya baru diketahui dari konfigurasi pengguna',
      ],
      answer: 0,
      explain:
        'Monomorfisasi membuat panggilan trait generic secepat panggilan biasa, dengan harga ukuran biner yang bertambah per tipe.',
    },
    {
      q: 'Apa kegunaan utama newtype seperti `struct Meter(f64)`?',
      options: [
        'Mencegah satuan tertukar, tanpa biaya tambahan saat runtime',
        'Membuat operasi aritmetika lebih cepat daripada `f64` biasa',
        'Mengubah satuan secara otomatis saat dua tipe dijumlahkan',
        'Menambahkan pemeriksaan batas nilai saat program berjalan',
      ],
      answer: 0,
      explain:
        'Newtype berukuran sama dengan tipe di dalamnya; gunanya memberi makna dan mencegah pencampuran satuan yang salah.',
    },
    {
      q: 'Di mana validasi sebaiknya diletakkan pada pola builder?',
      options: [
        'Di `build()`, sebelum struct dibuat',
        'Di setiap setter, dengan panic bila nilainya salah',
        'Di pemanggil, setelah struct-nya selesai dibuat',
        'Di `Drop`, sebelum struct-nya dibuang',
      ],
      answer: 0,
      explain:
        '`build()` adalah satu-satunya pintu keluar; memusatkan validasi di sana menjamin tidak ada objek tidak valid yang lolos.',
    },
    {
      q: 'Apa fungsi `PhantomData<Status>` pada pola type state?',
      options: [
        'Memakai parameter tipe yang tidak disimpan di field mana pun',
        'Menyimpan nilai status di memori supaya bisa dibaca saat runtime',
        'Membuat struct-nya otomatis aman dibagi antar thread',
        'Mencegah struct-nya disalin tanpa sengaja',
      ],
      answer: 0,
      explain:
        '`PhantomData` berukuran nol tetapi memberi tahu compiler bahwa parameter tipe itu bagian dari identitas struct.',
    },
    {
      q: 'Kenapa enum lebih aman daripada beberapa boolean untuk state machine?',
      options: [
        'Karena kombinasi yang mustahil tidak bisa ditulis',
        'Karena enum memakai memori lebih sedikit daripada satu boolean',
        'Karena boolean tidak bisa dipakai di dalam `match`',
        'Karena enum bisa ditambah variannya saat program berjalan',
      ],
      answer: 0,
      explain:
        'Data hanya ada di varian yang tepat, jadi kombinasi mustahil seperti selesai dengan progres 40% tidak bisa dibuat.',
    },
  ],
}
