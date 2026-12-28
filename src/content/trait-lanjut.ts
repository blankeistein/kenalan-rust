import type { Chapter } from './types'

export const chTraitLanjut: Chapter = {
  number: 12,
  slug: 'trait-lanjut',
  title: 'Trait Lanjutan: Konversi, Operator, dan Extension',
  subtitle: 'From, TryFrom, Display, operator overloading, associated type, dan kapan trait impl bentrok.',
  summary:
    'From/Into/TryFrom, Display dan Debug, Add/AddAssign/Index, associated type vs parameter generik, method default, extension trait, dan E0119.',
  minutes: 34,
  level: 'Mahir',
  goals: [
    'Menulis konversi dengan `From`/`Into` dan `TryFrom`/`TryInto` sesuai apakah konversi bisa gagal.',
    'Mengimplementasikan `Display` yang menghormati lebar format.',
    'Membebani operator aritmetika dan indeks dengan trait `std::ops`.',
    'Memilih associated type atau parameter generik, dan mengenali batas blanket impl.',
  ],
  blocks: [
    {
      kind: 'p',
      text: 'Trait adalah kontrak: siapa pun yang menyetujuinya wajib menyediakan perilaku tertentu. Bab [[bab:generik-trait]] mengajarkan dasar kontrak itu. Bab ini membahas kontrak yang **sudah disediakan std** — konversi, pencetakan, operator — karena di situlah kode Rust terasa lancar atau kaku. Seperti colokan listrik: kalau tipe datamu memakai standar yang sama dengan pustaka lain, semuanya tinggal disambungkan.',
    },
    {
      kind: 'table',
      head: ['Trait', 'Kontraknya', 'Kamu dapat gratis'],
      rows: [
        ['`From<T>`', 'membuat `Self` dari `T`', '`Into<Self>` otomatis'],
        ['`TryFrom<T>`', 'konversi yang bisa gagal', '`TryInto<Self>` otomatis'],
        ['`Display`', 'format untuk manusia', '`to_string()`, `{}`'],
        ['`Add`, `Sub`, `Mul`', 'operator aritmetika', '`+`, `-`, `*`'],
        ['`Index`', 'akses dengan `[]`', '`x[i]`'],
        ['`Deref`', 'perilaku seperti referensi', 'auto-deref method'],
      ],
    },
    { kind: 'h', text: 'From dan Into: pasangan otomatis' },
    {
      kind: 'p',
      text: 'Implementasikan `From`, dan `Into` datang sendiri lewat blanket impl di std. Itu sebabnya konvensinya: **tulis `From`, pakai `Into`**.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `#[derive(Debug)]
struct Celsius(f64);

#[derive(Debug)]
struct Fahrenheit(f64);

impl From<Celsius> for Fahrenheit {
    fn from(c: Celsius) -> Self {
        Fahrenheit(c.0 * 9.0 / 5.0 + 32.0)
    }
}

fn main() {
    let f: Fahrenheit = Celsius(100.0).into();
    let g = Fahrenheit::from(Celsius(0.0));
    let suhu = Celsius(-40.0);
    let h: Fahrenheit = suhu.into();
    println!("{f:?} {g:?} {h:?}");
}`,
      output: `Fahrenheit(212.0) Fahrenheit(32.0) Fahrenheit(-40.0)`,
    },
    {
      kind: 'p',
      text: 'Manfaat `Into` terasa saat menulis fungsi generik: fungsi cukup meminta `impl Into<Target>` dan menerima semua tipe yang punya konversi, tanpa kamu menulis satu pun `impl` tambahan.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use std::fmt::Debug;

#[derive(Debug)]
struct Meter(f64);

impl From<f64> for Meter {
    fn from(v: f64) -> Self {
        Meter(v)
    }
}

impl From<i32> for Meter {
    fn from(v: i32) -> Self {
        Meter(v as f64)
    }
}

fn tampilkan<T: Into<Meter> + Debug>(nilai: T) {
    print!("{nilai:?} -> "); // cetak dulu: into() mengambil alih nilai
    let m: Meter = nilai.into();
    println!("{m:?}");
}

fn main() {
    tampilkan(2.5);
    tampilkan(3);
    tampilkan(Meter(7.0));
}`,
      output: `2.5 -> Meter(2.5)
3 -> Meter(3.0)
Meter(7.0) -> Meter(7.0)`,
    },
    { kind: 'h', text: 'TryFrom: konversi yang bisa gagal' },
    {
      kind: 'p',
      text: 'Kalau konversi bisa ditolak (angka di luar rentang, teks bukan angka), jangan memaksakan `From`. Pakai `TryFrom` dengan tipe `Error` yang menjelaskan sebabnya.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `#[derive(Debug)]
struct Persen(u8);

#[derive(Debug)]
struct DiLuarRentang(i32);

impl TryFrom<i32> for Persen {
    type Error = DiLuarRentang;

    fn try_from(n: i32) -> Result<Self, Self::Error> {
        if (0..=100).contains(&n) {
            Ok(Persen(n as u8))
        } else {
            Err(DiLuarRentang(n))
        }
    }
}

fn main() {
    println!("{:?}", Persen::try_from(42));
    println!("{:?}", Persen::try_from(140));

    let p: Result<Persen, _> = 77.try_into();
    println!("{:?}", p);
}`,
      output: `Ok(Persen(42))
Err(DiLuarRentang(140))
Ok(Persen(77))`,
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Kenapa Error berupa tipe sendiri',
      text: 'Memakai `type Error = String` cepat, tetapi pemanggil tidak bisa membedakan sebab galat tanpa memeriksa teks. Tipe galat khusus membuat `match` pada sebab mungkin, dan `?` tetap bekerja karena `TryFrom` sudah disiapkan untuk itu.',
    },
    { kind: 'h', text: 'Display: format yang menghormati lebar' },
    {
      kind: 'p',
      text: '`Display` adalah trait yang paling sering diimplementasikan setelah `Debug`. Aturannya sederhana: tulis dengan `write!` atau `f.pad`, jangan dengan `print!`. Tanpa `f.pad`, pengatur lebar seperti `{:>12}` diabaikan diam-diam.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use std::fmt;

struct Uang {
    rupiah: u64,
}

impl fmt::Display for Uang {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        let teks = self.rupiah.to_string();
        let mut balik = String::new();
        for (i, c) in teks.chars().rev().enumerate() {
            if i > 0 && i % 3 == 0 {
                balik.push('.');
            }
            balik.push(c);
        }
        let angka: String = balik.chars().rev().collect();
        f.pad(&format!("Rp{angka}"))
    }
}

fn main() {
    let u = Uang { rupiah: 1_250_000 };
    println!("{u}");
    println!("|{:>14}|", u);
    println!("|{:<14}|", u);
}`,
      output: `Rp1.250.000
|   Rp1.250.000|
|Rp1.250.000   |`,
    },
    {
      kind: 'table',
      head: ['Ditulis di `fmt`', 'Akibat'],
      rows: [
        ['`write!(f, "{}", teks)`', 'lebar dan perataan dari pemanggil diabaikan'],
        ['`f.pad(&teks)`', 'lebar, perataan, dan isi dihormati'],
        ['`f.pad_integral(...)`', 'untuk angka; menangani tanda dan nol di depan'],
        ['`print!("...")`', 'salah tempat: menulis ke stdout, bukan ke formatter'],
      ],
    },
    {
      kind: 'p',
      text: '`Debug` tetap bisa diturunkan dengan `#[derive(Debug)]`, jadi implementasi manual biasanya hanya untuk `Display`. Kalau kamu ingin `Display` untuk sebuah pembungkus tanpa menulis kode, crate `displaydoc` atau pola newtype membantu — tetapi menulis `fmt` sendiri hanya butuh lima baris.',
    },
    { kind: 'h', text: 'Operator overloading dengan std::ops' },
    {
      kind: 'p',
      text: 'Rust tidak mengizinkan operator buatan sendiri, tetapi setiap operator bawaan punya trait. `a + b` hanyalah panggilan `Add::add(a, b)`.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use std::ops::{Add, AddAssign};

#[derive(Debug, Clone, Copy, PartialEq)]
struct Vec2 {
    x: f64,
    y: f64,
}

impl Add for Vec2 {
    type Output = Vec2;

    fn add(self, lain: Vec2) -> Vec2 {
        Vec2 {
            x: self.x + lain.x,
            y: self.y + lain.y,
        }
    }
}

impl AddAssign for Vec2 {
    fn add_assign(&mut self, lain: Vec2) {
        self.x += lain.x;
        self.y += lain.y;
    }
}

fn main() {
    let a = Vec2 { x: 1.0, y: 2.0 };
    let b = Vec2 { x: 3.0, y: -1.0 };

    println!("{:?}", a + b);

    let mut c = a;
    c += b;
    println!("{:?}", c);
}`,
      output: `Vec2 { x: 4.0, y: 1.0 }
Vec2 { x: 4.0, y: 1.0 }`,
    },
    {
      kind: 'p',
      text: '`Add` mengambil `self` berdasarkan nilai, jadi `a + b` memindahkan `a` — kecuali tipenya `Copy`, seperti di atas. Untuk tipe berat, implementasikan juga `Add<&Vec2> for &Vec2` agar penjumlahan tidak menyalin data.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use std::ops::Index;

struct Riwayat {
    data: Vec<i32>,
}

impl Index<usize> for Riwayat {
    type Output = i32;

    fn index(&self, i: usize) -> &i32 {
        // indeks 0 = paling baru
        &self.data[self.data.len() - 1 - i]
    }
}

fn main() {
    let r = Riwayat { data: vec![10, 20, 30] };
    println!("{} {} {}", r[0], r[1], r[2]);
}`,
      output: `30 20 10`,
    },
    {
      kind: 'callout',
      tone: 'warn',
      title: 'Index tidak boleh gagal dengan cara aneh',
      text: '`Index` tidak mengembalikan `Result`; kalau indeks di luar batas, panic adalah satu-satunya jalan keluar. Untuk akses yang bisa gagal tanpa panic, sediakan method biasa seperti `fn get(&self, i: usize) -> Option<&i32>` dan biarkan `Index` hanya untuk kasus yang sudah dijamin.',
    },
    { kind: 'h', text: 'Associated type atau parameter generik' },
    {
      kind: 'p',
      text: 'Perbedaannya satu kalimat: **associated type** berarti satu implementasi per tipe; **parameter generik** berarti banyak implementasi yang boleh berdampingan.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `trait Wadah {
    type Isi;
    fn taruh(&mut self, isi: Self::Isi);
    fn hitung(&self) -> usize;
}

struct Tumpukan<T> {
    isi: Vec<T>,
}

impl<T> Tumpukan<T> {
    fn baru() -> Self {
        Tumpukan { isi: Vec::new() }
    }
}

impl<T> Wadah for Tumpukan<T> {
    type Isi = T;

    fn taruh(&mut self, isi: T) {
        self.isi.push(isi);
    }

    fn hitung(&self) -> usize {
        self.isi.len()
    }
}

fn main() {
    let mut t = Tumpukan::baru();
    t.taruh("a");
    t.taruh("b");
    println!("{} item", t.hitung());
}`,
      output: `2 item`,
    },
    {
      kind: 'table',
      head: ['Bentuk', 'Berapa impl per tipe', 'Contoh di std'],
      rows: [
        ['`trait Wadah { type Isi; }`', 'satu', '`Iterator::Item`, `Add::Output`'],
        ['`trait Ubah<T> { }`', 'banyak', '`From<T>`, `PartialEq<Rhs>`'],
        ['`type` memaksa inferensi jelas', 'tidak ambigu', '`iter().sum::<i32>()`'],
        ['parameter generik lebih luwes', 'bisa ambigu', '`impl From<A> for X` dan `From<B> for X`'],
      ],
    },
    {
      kind: 'p',
      text: 'Iterator memakai associated type `Item` karena satu iterator punya satu tipe elemen. `From` memakai parameter generik karena satu tipe boleh dibuat dari banyak sumber. Ikuti pola yang sama saat merancang trait sendiri.',
    },
    { kind: 'h', text: 'Method default dan extension trait' },
    {
      kind: 'p',
      text: 'Method default memberi implementasi siap pakai; tipe yang menyetujui kontrak hanya perlu mengisi bagian yang benar-benar khusus. Extension trait menambahkan method ke tipe yang bukan milikmu, seperti `&str` atau `String`.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `trait Ringkas {
    fn ringkas(&self) -> String;

    // method default: memakai method wajib di atas
    fn cetak_ringkas(&self) {
        println!(">> {}", self.ringkas());
    }
}

impl Ringkas for &str {
    fn ringkas(&self) -> String {
        if self.chars().count() > 10 {
            let potong: String = self.chars().take(7).collect();
            format!("{potong}...")
        } else {
            self.to_string()
        }
    }
}

fn main() {
    "Rust".cetak_ringkas();
    "Belajar Rust dari nol".cetak_ringkas();
}`,
      output: `>> Rust
>> Belajar...`,
    },
    {
      kind: 'p',
      text: 'Extension trait harus diimpor agar method-nya terlihat. Itu bukan bug: trait hanya aktif di scope tempat ia `use`-d, sehingga dua crate bisa menambahkan method bernama sama tanpa saling mengganggu.',
    },
    { kind: 'h', text: 'Blanket impl dan tabrakan E0119' },
    {
      kind: 'p',
      text: 'Blanket impl menulis `impl<T: Syarat> Trait for T`, sehingga semua tipe yang memenuhi syarat langsung mendapat trait itu. Kekuatannya sekaligus batasnya: setelah blanket impl ada, tidak ada ruang untuk impl khusus karena compiler tidak boleh menebak mana yang dipakai.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `trait Cetak {
    fn cetak(&self);
}

impl<T: std::fmt::Display> Cetak for T {
    fn cetak(&self) {
        println!("{self}");
    }
}

// impl Cetak for Vec<i32> {
//     fn cetak(&self) {
//         println!("{self:?}");
//     }
// }

fn main() {
    42i32.cetak();
    "halo".cetak();
}`,
      output: `42
halo`,
    },
    {
      kind: 'code',
      lang: 'text',
      title: 'Keluaran bila impl khusus dibuka',
      code: `error[E0119]: conflicting implementations of trait \`Cetak\` for type \`Vec<i32>\`
  |
3 | impl<T: std::fmt::Display> Cetak for T {
  | -------------------------------------- first implementation here
  |
9 | impl Cetak for Vec<i32> {
  | ^^^^^^^^^^^^^^^^^^^^^^^ conflicting implementation for \`Vec<i32>\``,
    },
    {
      kind: 'p',
      text: 'Jalan keluarnya newtype: bungkus tipe orang lain dengan tipe milikmu, lalu implementasikan trait padanya. Ini juga mematuhi **orphan rule** — kamu hanya boleh menulis `impl Trait for Tipe` bila trait atau tipenya berasal dari crate-mu.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `trait Cetak {
    fn cetak(&self);
}

struct Daftar(Vec<i32>);

impl Cetak for Daftar {
    fn cetak(&self) {
        println!("{} angka: {:?}", self.0.len(), self.0);
    }
}

fn main() {
    Daftar(vec![1, 2, 3]).cetak();
}`,
      output: `3 angka: [1, 2, 3]`,
    },
    {
      kind: 'callout',
      tone: 'warn',
      title: 'Kalau salah: impl untuk tipe asing',
      text: 'Menulis `impl fmt::Display for Vec<i32>` di crate-mu gagal dengan `error[E0117]: only traits defined in the current crate can be implemented for types defined outside of the crate`. Bungkus dengan newtype, atau sediakan fungsi bantu, bukan memaksa.',
    },
    {
      kind: 'exercise',
      title: 'Latihan 1 — Konversi dua arah dengan galat yang jelas',
      prompt:
        'Buat tipe `Nilai(u8)` untuk nilai ujian 0–100. Implementasikan `TryFrom<i32>` dengan galat `DiLuarRentang(i32)`, lalu `From<Nilai> for char` yang memetakan >=85 ke `A`, >=70 ke `B`, >=55 ke `C`, sisanya `D`. Cetak tiga contoh, termasuk satu yang gagal.',
      lang: 'rust',
      solution: `#[derive(Debug)]
struct Nilai(u8);

#[derive(Debug)]
struct DiLuarRentang(i32);

impl TryFrom<i32> for Nilai {
    type Error = DiLuarRentang;

    fn try_from(n: i32) -> Result<Self, Self::Error> {
        if (0..=100).contains(&n) {
            Ok(Nilai(n as u8))
        } else {
            Err(DiLuarRentang(n))
        }
    }
}

impl From<Nilai> for char {
    fn from(n: Nilai) -> char {
        match n.0 {
            85..=100 => 'A',
            70..=84 => 'B',
            55..=69 => 'C',
            _ => 'D',
        }
    }
}

fn main() {
    for masukan in [92, 71, 40, 120] {
        match Nilai::try_from(masukan) {
            Ok(n) => {
                print!("{masukan} -> {n:?} "); // sebelum n dipindah ke char::from
                println!("predikat {}", char::from(n));
            }
            Err(e) => println!("{masukan} ditolak: {e:?}"),
        }
    }
}`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 2 — Durasi dengan operator dan Display',
      prompt:
        'Buat struct `Durasi { detik: u64 }`. Implementasikan `Add` dan `AddAssign`, lalu `Display` yang mencetak `1j 02m 05d` (jam dan menit dua digit). Pastikan `println!("{:>12}", d)` menghormati lebar 12.',
      lang: 'rust',
      solution: `use std::fmt;
use std::ops::{Add, AddAssign};

#[derive(Clone, Copy, Debug)]
struct Durasi {
    detik: u64,
}

impl Add for Durasi {
    type Output = Durasi;

    fn add(self, lain: Durasi) -> Durasi {
        Durasi { detik: self.detik + lain.detik }
    }
}

impl AddAssign for Durasi {
    fn add_assign(&mut self, lain: Durasi) {
        self.detik += lain.detik;
    }
}

impl fmt::Display for Durasi {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        let j = self.detik / 3600;
        let m = (self.detik % 3600) / 60;
        let d = self.detik % 60;
        f.pad(&format!("{j}j {m:02}m {d:02}d"))
    }
}

fn main() {
    let mut a = Durasi { detik: 3_725 }; // 1j 02m 05d
    a += Durasi { detik: 61 };
    let b = a + Durasi { detik: 3_600 };
    println!("{}", a);
    println!("{}", b);
    println!("|{:>14}|", b);
}`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 3 — Extension trait untuk String',
      prompt:
        'Buat extension trait `Judul` dengan method default `judulkan(&self) -> String` yang mengubah teks menjadi Title Case (huruf pertama tiap kata besar, sisanya kecil), dan method wajib `jumlah_kata(&self) -> usize`. Implementasikan untuk `&str` dan pakai pada tiga kalimat. Petunjuk: method default hanya boleh memakai kemampuan yang dijanjikan trait, jadi beri supertrait `AsRef<str>`.',
      lang: 'rust',
      solution: `trait Judul: AsRef<str> {
    fn jumlah_kata(&self) -> usize;

    fn judulkan(&self) -> String {
        self.as_ref()
            .split_whitespace()
            .map(|kata| {
                let mut huruf = kata.chars();
                match huruf.next() {
                    Some(pertama) => {
                        pertama.to_uppercase().collect::<String>()
                            + &huruf.as_str().to_lowercase()
                    }
                    None => String::new(),
                }
            })
            .collect::<Vec<_>>()
            .join(" ")
    }
}

impl Judul for &str {
    fn jumlah_kata(&self) -> usize {
        self.split_whitespace().count()
    }
}

fn main() {
    for teks in ["belajar rust itu menyenangkan", "OWNERSHIP dan BORROWING", "trait"] {
        println!("{} kata: {}", teks.jumlah_kata(), teks.judulkan());
    }
}`,
    },
  ],
  quiz: [
    {
      q: 'Kenapa konvensinya menulis `From` dan bukan `Into`?',
      options: [
        'Karena begitu `From` ditulis, `Into` untuk arah yang sama didapat gratis',
        'Karena `Into` hanya bisa diimplementasikan untuk tipe dari std',
        'Karena `From` tidak menyalin data sehingga selalu lebih cepat',
        'Karena `Into` harus menangani kemungkinan konversi yang gagal',
      ],
      answer: 0,
      explain:
        'std memiliki blanket impl `impl<T, U: From<T>> Into<U> for T`, jadi satu `From` memberi `Into` gratis dan sekaligus menerima semua pemanggil yang memakai `Into`.',
    },
    {
      q: 'Kapan `TryFrom` lebih tepat daripada `From`?',
      options: [
        'Saat konversinya bisa gagal',
        'Saat tipe asalnya lebih besar daripada tipe tujuannya di memori',
        'Saat konversi harus berjalan tanpa menyalin data sama sekali',
        'Saat tipe tujuannya berasal dari crate lain',
      ],
      answer: 0,
      explain:
        '`From` menjanjikan konversi yang selalu berhasil. Kalau ada kemungkinan gagal, `TryFrom` dengan `Error` khusus supaya sebabnya bisa diperiksa.',
    },
    {
      q: 'Apa akibatnya bila `Display` ditulis dengan `write!(f, "{}", teks)` tanpa `f.pad`?',
      options: [
        'Pengatur lebar dan perataan seperti `{:>12}` diabaikan',
        'Compiler menolak karena `fmt` wajib memanggil `f.pad`',
        'Teksnya tercetak, tetapi newline di akhir ikut hilang',
        'Program panic bila lebar yang diminta kurang dari panjang teks',
      ],
      answer: 0,
      explain:
        '`f.pad` yang membaca `f.width()` dan `f.align()`. Tanpa itu, `{:>14}` tidak mengubah apa pun.',
    },
    {
      q: 'Operator `+` pada tipe buatanmu diimplementasikan lewat trait apa?',
      options: ['`std::ops::Add`', '`std::ops::Plus`', '`std::fmt::Add`', '`std::cmp::Add`'],
      answer: 0,
      explain:
        'Setiap operator punya trait di `std::ops`. `+` adalah `Add::add`, `+=` adalah `AddAssign::add_assign`.',
    },
    {
      q: 'Kenapa `Index` tidak mengembalikan `Option`?',
      options: [
        'Karena `Index` untuk akses yang dijamin sah; sisanya lewat method seperti `get`',
        'Karena `Option` tidak bisa dipakai sebagai associated type',
        'Karena compiler sudah memeriksa semua indeks saat kompilasi',
        'Karena mengembalikan `Option` akan menyalin elemennya',
      ],
      answer: 0,
      explain:
        'Kontrak `Index` mengembalikan `&Output` langsung; pelanggaran batas adalah panic. Untuk pencarian aman, sediakan `get` yang mengembalikan `Option`.',
    },
    {
      q: 'Apa perbedaan utama associated type dengan parameter generik pada trait?',
      options: [
        'Associated type ditentukan sekali per impl; parameter generik bisa punya banyak impl',
        'Associated type dipilih pemanggil, parameter generik dipilih pembuat impl',
        'Associated type diperiksa saat runtime, parameter generik saat kompilasi',
        'Associated type hanya untuk tipe angka, parameter generik untuk semua tipe',
      ],
      answer: 0,
      explain:
        'Satu `impl` per tipe untuk associated type, sehingga inferensi tidak ambigu. Parameter generik memungkinkan `impl Trait<A> for X` dan `impl Trait<B> for X` sekaligus.',
    },
    {
      q: 'Kenapa `Iterator` memakai associated type `Item` dan bukan `Iterator<T>`?',
      options: [
        'Karena satu iterator hanya menghasilkan satu tipe elemen',
        'Karena `Iterator` dibuat sebelum Rust mendukung parameter generik',
        'Karena `Item` bisa berganti tipe di setiap pemanggilan `next`',
        'Karena parameter generik tidak boleh dipakai di dalam `Option`',
      ],
      answer: 0,
      explain:
        'Satu tipe iterator menghasilkan satu jenis elemen. Associated type membuat `next()` jelas tipenya tanpa menulis parameter setiap kali.',
    },
    {
      q: 'Apa fungsi method default pada trait?',
      options: [
        'Memberi implementasi siap pakai yang boleh ditimpa',
        'Membuat trait bisa dipakai tanpa menulis `impl` sama sekali',
        'Memberi nilai awal untuk field yang belum diisi',
        'Mencegah tipe lain menimpa perilaku method itu',
      ],
      answer: 0,
      explain:
        'Method default dibangun di atas method wajib, sehingga kamu hanya mendefinisikan bagian yang khas untuk tipe itu.',
    },
    {
      q: 'Kenapa blanket impl menghalangi impl khusus untuk satu tipe?',
      options: [
        'Karena dua impl akan berlaku untuk tipe yang sama (E0119)',
        'Karena blanket impl hanya boleh ditulis di dalam pustaka standar',
        'Karena impl khusus selalu menang dan membuat blanket impl mati',
        'Karena trait dengan blanket impl otomatis menjadi privat',
      ],
      answer: 0,
      explain:
        'Dua implementasi yang mungkin tumpang tindih ditolak. Solusinya newtype atau mengubah syarat blanket impl.',
    },
    {
      q: 'Apa yang diatur orphan rule?',
      options: [
        'Impl hanya boleh ditulis kalau trait atau tipenya berasal dari crate-mu',
        'Setiap trait harus punya paling sedikit satu impl di crate yang sama',
        'Trait dari crate lain hanya boleh dipakai lewat `dyn Trait`',
        'Tipe yang tidak dipakai di mana pun akan dibuang compiler',
      ],
      answer: 0,
      explain:
        'Aturan ini mencegah dua crate mendefinisikan implementasi yang sama untuk tipe yang sama. Newtype adalah jalan keluar standarnya.',
    },
  ],
}
