import type { Chapter } from './types'

export const ch02: Chapter = {
  number: 2,
  slug: 'dasar-bahasa',
  title: 'Variabel, Tipe Data, dan Fungsi',
  subtitle: 'Fondasi sintaks Rust: binding, mutabilitas, shadowing, tipe skalar, dan fungsi.',
  summary: 'let, mut, shadowing, tipe skalar & compound, konstanta, dan fungsi yang mengembalikan nilai.',
  minutes: 28,
  level: 'Pemula',
  goals: [
    'Membedakan binding immutable dan mutable serta kapan memakai masing-masing.',
    'Memahami shadowing dan perbedaannya dengan mutasi.',
    'Mengenali tipe skalar dan compound beserta ukurannya.',
    'Menulis fungsi dengan parameter dan nilai kembali (termasuk ekspresi implisit).',
  ],
  blocks: [
    {
      kind: 'p',
      text: 'Program Rust tersusun dari pernyataan (**statement**) yang melakukan sesuatu dan ekspresi (**expression**) yang menghasilkan nilai. Perbedaan ini bukan sekadar teori: ia menjelaskan kenapa fungsi Rust mengembalikan nilai tanpa kata kunci `return`.',
    },
    { kind: 'h', text: 'Variabel immutable secara default' },
    {
      kind: 'p',
      text: 'Binding dibuat dengan `let` dan tidak bisa diubah nilainya. Ini keputusan desain: sebagian besar variabel seharusnya tidak berubah, dan compiler memaksa kita menyatakan niat secara eksplisit.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    let x = 5;
    println!("nilai x = {x}");

    // x = 6; // error[E0384]: cannot assign twice to immutable variable
}`,
      output: `nilai x = 5`,
    },
    {
      kind: 'p',
      text: 'Jika nilai memang perlu berubah, tambahkan `mut`. Compiler akan mengizinkan penugasan ulang, tetapi tetap memeriksa tipe dan masa hidup nilainya.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    let mut hitungan = 0;
    println!("awal: {hitungan}");

    hitungan += 1;
    hitungan += 10;
    println!("akhir: {hitungan}");
}`,
      output: `awal: 0
akhir: 11`,
    },
    { kind: 'h', text: 'Shadowing' },
    {
      kind: 'p',
      text: 'Kamu boleh mendeklarasikan ulang nama yang sama. Binding lama tertutup (**shadowed**) oleh yang baru. Beda pentingnya dengan `mut`: shadowing membuat binding baru, sehingga tipenya boleh berbeda.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    let panjang = "  123  "; // &str
    let panjang = panjang.trim(); // &str, sudah tanpa spasi
    let panjang: u32 = panjang.parse().unwrap(); // sekarang u32

    println!("panjang = {panjang}, ditambah 1 = {}", panjang + 1);
}`,
      output: `panjang = 123, ditambah 1 = 124`,
    },
    {
      kind: 'callout',
      tone: 'info',
      title: 'Scope menentukan masa hidup binding',
      text: 'Binding hasil shadowing di dalam blok `{ ... }` hanya berlaku di blok itu. Setelah blok selesai, binding luar kembali terlihat.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    let x = 1;
    {
        let x = x * 10; // shadow di scope dalam
        println!("di dalam: {x}");
    }
    println!("di luar: {x}");
}`,
      output: `di dalam: 10
di luar: 1`,
    },
    { kind: 'h', text: 'Tipe data skalar' },
    {
      kind: 'p',
      text: 'Empat kelompok tipe skalar: bilangan bulat, bilangan pecahan, boolean, dan karakter.',
    },
    {
      kind: 'table',
      head: ['Tipe', 'Ukuran', 'Rentang / nilai'],
      rows: [
        ['`i8` / `u8`', '8 bit', '−128..=127 / 0..=255'],
        ['`i32` / `u32`', '32 bit', '−2³¹..=2³¹−1 / 0..=2³²−1 (default `i32`)'],
        ['`i64` / `u64`', '64 bit', '±9,2 × 10¹⁸'],
        ['`isize` / `usize`', 'arsitektur', 'indeks koleksi dan panjang slice'],
        ['`f32` / `f64`', '32 / 64 bit', 'IEEE-754, default `f64`'],
        ['`bool`', '1 byte', '`true` atau `false`'],
        ['`char`', '4 byte', 'Satu scalar Unicode, mis. `\'🦀\'`'],
      ],
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    let desimal = 1_000_000; // garis bawah hanya pemisah visual
    let heksa = 0xff;
    let oktal = 0o77;
    let biner = 0b1010_0111;
    let byte = b'A'; // u8 dari literal byte

    let pi = 3.14159_f32;
    let aktif = true;
    let huruf = 'R';

    println!("{desimal} {heksa} {oktal} {biner} {byte} {pi} {aktif} {huruf}");
}`,
      output: `1000000 255 63 167 65 3.14159 true R`,
    },
    {
      kind: 'callout',
      tone: 'warn',
      title: 'Overflow bilangan bulat',
      text: 'Pada build debug, overflow memicu panic. Pada build release, nilai akan "membungkus" (wrap) tanpa peringatan. Gunakan `checked_add`, `saturating_add`, atau `wrapping_add` bila perilaku harus eksplisit.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    let maks: u8 = 255;

    // Panic di mode debug: attempt to add with overflow
    // let lebih = maks + 1;

    println!("checked  : {:?}", maks.checked_add(1)); // None
    println!("saturating: {}", maks.saturating_add(1)); // berhenti di 255
    println!("wrapping : {}", maks.wrapping_add(1)); // kembali ke 0
}`,
      output: `checked  : None
saturating: 255
wrapping : 0`,
    },
    { kind: 'h', text: 'Tipe compound: tuple dan array' },
    {
      kind: 'p',
      text: 'Tuple mengelompokkan nilai bertipe berbeda dengan jumlah tetap. Array menyimpan banyak nilai bertipe sama, panjangnya tetap dan diketahui saat kompilasi. Untuk panjang dinamis, gunakan `Vec` (bab [[bab:koleksi]]).',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    let titik: (i32, i32) = (3, -4);
    let (x, y) = titik; // destructuring
    println!("x = {x}, y = {y}, akses langsung = {}", titik.1);

    let nilai: [i32; 4] = [80, 90, 75, 100];
    let sama = [0u8; 3]; // [0, 0, 0]
    println!("nilai ke-2 = {}", nilai[1]);
    println!("panjang = {}, nol = {:?}", nilai.len(), sama);

    let rata = nilai.iter().sum::<i32>() as f64 / nilai.len() as f64;
    println!("rata-rata = {rata:.1}");
}`,
      output: `x = 3, y = -4, akses langsung = -4
nilai ke-2 = 90
panjang = 4, nol = [0, 0, 0]
rata-rata = 86.2`,
    },
    {
      kind: 'callout',
      tone: 'warn',
      title: 'Indeks di luar batas',
      text: 'Mengakses `nilai[10]` akan panic saat runtime. Jika indeks berasal dari input pengguna, pakai `nilai.get(10)` yang mengembalikan `Option<&i32>`.',
    },
    { kind: 'h', text: 'Konstanta dan statis' },
    {
      kind: 'p',
      text: '`const` dihitung saat kompilasi dan disisipkan ke setiap pemakaian. `static` punya satu alamat memori tetap selama program berjalan. Keduanya wajib bertipe eksplisit.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `const MAKS_POIN: u32 = 100_000;
static NAMA_APP: &str = "PoinKu";

fn hitung(bonus: u32) -> u32 {
    MAKS_POIN + bonus
}

fn main() {
    println!("{} — konstanta {}", NAMA_APP, MAKS_POIN);
    println!("skor maksimal: {}", hitung(500));
}`,
      output: `PoinKu — konstanta 100000
skor maksimal: 100500`,
    },
    { kind: 'h', text: 'Fungsi' },
    {
      kind: 'p',
      text: 'Fungsi dideklarasikan dengan `fn`, parameternya wajib bertipe, dan tipe kembalian ditulis setelah `->`. Nilai terakhir tanpa titik koma adalah nilai kembalian.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn sapa(nama: &str) -> String {
    format!("Halo, {nama}!")
}

fn luas(p: f64, l: f64) -> f64 {
    p * l // ekspresi, tanpa titik koma
}

fn luas_eksplisit(p: f64, l: f64) -> f64 {
    return p * l;
}

fn main() {
    println!("{}", sapa("Rani"));
    println!("luas = {:.2}", luas(4.0, 2.5));
    println!("luas = {:.2}", luas_eksplisit(4.0, 2.5));
}`,
      output: `Halo, Rani!
luas = 10.00
luas = 10.00`,
    },
    {
      kind: 'callout',
      tone: 'warn',
      title: 'Titik koma yang mengubah arti',
      text: 'Menambahkan `;` di baris terakhir fungsi membuat ekspresi menjadi statement, sehingga fungsi mengembalikan `()` dan compiler melaporkan "mismatched types". Ini kesalahan paling umum pemula.',
    },
    {
      kind: 'p',
      text: 'Fungsi juga bisa menjadi ekspresi di dalam `let`, karena blok `{ ... }` adalah ekspresi:',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    let suhu_c = 30.0;
    let suhu_f = {
        let hasil = suhu_c * 9.0 / 5.0 + 32.0;
        hasil // nilai blok
    };

    println!("{suhu_c}°C = {suhu_f}°F");
}`,
      output: `30°C = 86°F`,
    },
    { kind: 'h', text: 'Komentar dan dokumentasi' },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/lib.rs',
      code: `// Komentar biasa, diabaikan compiler.

/// Menghitung rata-rata dari slice bilangan.
///
/// # Contoh
///
/// \`\`\`
/// let r = rata_rata(&[2, 4, 6]);
/// assert_eq!(r, 4.0);
/// \`\`\`
pub fn rata_rata(angka: &[f64]) -> f64 {
    if angka.is_empty() {
        return 0.0;
    }
    angka.iter().sum::<f64>() / angka.len() as f64
}`,
    },
    {
      kind: 'p',
      text: 'Komentar `///` menghasilkan dokumentasi HTML lewat `cargo doc --open`, dan blok kode di dalamnya **dijalankan sebagai test** oleh `cargo test` (doc test).',
    },
    {
      kind: 'exercise',
      title: 'Latihan 1 — Konversi suhu',
      prompt:
        'Tulis fungsi `celsius_ke_fahrenheit(c: f64) -> f64` dengan rumus `c * 9.0 / 5.0 + 32.0`. Cetak hasil untuk 0, 25, dan 100 derajat dengan dua angka desimal. Perhatikan: tidak boleh ada `return` eksplisit.',
      lang: 'rust',
      solution: `fn celsius_ke_fahrenheit(c: f64) -> f64 {
    c * 9.0 / 5.0 + 32.0
}

fn main() {
    for c in [0.0, 25.0, 100.0] {
        println!("{c:.1}°C = {:.1}°F", celsius_ke_fahrenheit(c));
    }
}`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 2 — Struk belanja dengan tuple',
      prompt:
        'Simpan tiga barang sebagai array berisi tuple `(&str, u32, u32)`: nama, harga satuan, dan jumlah. Cetak subtotal tiap barang dengan membongkar tuple-nya di `for`, lalu cetak totalnya. Tentukan sendiri variabel mana yang perlu `mut`.',
      lang: 'rust',
      solution: `fn main() {
    let belanja = [("beras", 15_000, 2), ("telur", 2_500, 10), ("gula", 14_000, 1)];
    let mut total = 0; // satu-satunya yang berubah

    for (nama, harga, jumlah) in belanja {
        let subtotal = harga * jumlah;
        total += subtotal;
        println!("{nama}: {subtotal}");
    }
    println!("total: {total}");
}`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 3 — Fungsi dan shadowing bertipe baru',
      prompt:
        'Tulis fungsi `fahrenheit_ke_celsius(f: f64) -> f64` yang mengembalikan hasil sebagai ekspresi terakhir (tanpa `return`). Di `main`, hitung 212 F, format hasilnya jadi satu angka di belakang koma, dan simpan ke variabel bernama sama dengan hasil sebelumnya (shadowing) sehingga tipenya berubah dari `f64` ke `String`.',
      lang: 'rust',
      solution: `fn fahrenheit_ke_celsius(f: f64) -> f64 {
    (f - 32.0) * 5.0 / 9.0
}

fn main() {
    let f = 212.0;
    let hasil = fahrenheit_ke_celsius(f);   // f64
    let hasil = format!("{hasil:.1}");      // String, variabel baru
    println!("{f} F = {hasil} C");
}`,
    },
  ],
  quiz: [
    {
      q: 'Apa yang terjadi jika `let x = 5; x = 6;` dikompilasi?',
      options: [
        'Berjalan, dan `x` bernilai 6 tanpa pesan apa pun',
        'Berjalan, tetapi compiler memberi peringatan `unused_mut`',
        'Error E0384 karena `x` tidak bisa ditugaskan dua kali',
        'Kompilasi lolos, lalu program panic saat `x` diubah',
      ],
      answer: 2,
      explain:
        'Binding tanpa `mut` immutable. Compiler menolak penugasan ulang dengan error E0384. Tambahkan `mut` atau gunakan binding baru.',
    },
    {
      q: 'Apa beda `mut` dan shadowing?',
      options: [
        '`mut` membuat variabel baru di memori, shadowing menimpa nilai pada alamat yang sama',
        'Shadowing membuat binding baru yang tipenya boleh berbeda; `mut` mengubah nilai di binding yang sama',
        'Keduanya boleh mengganti tipe, tetapi `mut` hanya berlaku di dalam satu fungsi',
        'Shadowing hanya bisa di blok dalam, sedangkan `mut` bisa di mana saja',
      ],
      answer: 1,
      explain:
        'Shadowing mendeklarasikan binding baru dengan nama sama, jadi tipenya bebas berbeda. `mut` mempertahankan satu binding, hanya nilainya yang bisa berubah.',
    },
    {
      q: 'Berapa ukuran `char` di Rust?',
      options: ['1 byte', '2 byte', '4 byte', 'Bergantung isi karakter'],
      answer: 2,
      explain:
        '`char` adalah scalar Unicode, selalu 4 byte, sehingga bisa menyimpan emoji dan aksara di luar Basic Multilingual Plane.',
    },
    {
      q: 'Kenapa `fn kali(a: i32, b: i32) -> i32 { a * b; }` gagal dikompilasi?',
      options: [
        'Karena fungsi yang mengembalikan nilai wajib memakai `return`',
        'Karena titik koma membuat blok mengembalikan `()`, bukan `i32`',
        'Karena `a` dan `b` harus dideklarasikan `mut` sebelum dikalikan',
        'Karena hasil perkalian `i32` otomatis menjadi `i64`',
      ],
      answer: 1,
      explain:
        'Tanpa titik koma, `a * b` adalah ekspresi terakhir dan menjadi nilai fungsi. Dengan titik koma, nilainya dibuang dan fungsi mengembalikan unit `()`.',
    },
    {
      q: 'Tipe default untuk bilangan bulat dan pecahan berturut-turut adalah...',
      options: ['`i64` dan `f32`', '`i32` dan `f64`', '`isize` dan `f64`', '`u32` dan `f32`'],
      answer: 1,
      explain:
        'Rust memilih `i32` untuk bilangan bulat dan `f64` untuk pecahan ketika tipe tidak bisa disimpulkan dari konteks.',
    },
    {
      q: 'Apa perbedaan `let` dan `let mut`?',
      options: [
        '`let mut` membuat variabel bisa diubah nilainya, `let` tidak',
        '`let` untuk nilai di stack, `let mut` untuk nilai di heap',
        '`let mut` membuat variabel boleh berganti tipe di tengah jalan',
        '`let` hanya untuk konstanta yang diketahui saat kompilasi',
      ],
      answer: 0,
      explain:
        'Mutabilitas harus dinyatakan eksplisit: tanpa `mut`, compiler menolak penugasan ulang.',
    },
  ],
}
