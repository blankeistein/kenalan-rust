import type { Chapter } from './types'

export const chAngkaTeks: Chapter = {
  number: 6,
  slug: 'angka-teks',
  title: 'Angka, Teks, dan Konversi',
  subtitle: 'Integer yang tidak meluap, konversi yang tidak menipu, dan teks UTF-8 yang tidak terpotong di tengah huruf.',
  summary:
    'Rentang tiap tipe angka, overflow dan checked_/wrapping_/saturating_, as versus From/TryFrom, parse dengan galat yang jelas, serta char, byte, dan batas potong UTF-8.',
  minutes: 24,
  level: 'Pemula',
  goals: [
    'Memilih tipe angka berdasarkan rentang yang benar-benar dibutuhkan.',
    'Mengenali overflow dan memakai `checked_`, `wrapping_`, atau `saturating_` sesuai maksudnya.',
    'Mengganti `as` dengan `From`/`TryFrom` saat konversi bisa gagal.',
    'Menghitung huruf dan byte dengan benar serta memotong teks hanya di batas karakter.',
  ],
  blocks: [
    {
      kind: 'p',
      text: 'Gelas ukur di dapur punya garis maksimal 250 ml. Menuang 300 ml tidak membuat gelasnya membesar — airnya tumpah. Angka di komputer bekerja sama: setiap tipe punya wadah dengan ukuran tetap, dan `u8` hanya muat 0 sampai 255. Memahami wadahnya membuat kamu tahu kapan hasil hitungan akan tumpah, kapan perlu wadah lebih besar, dan kapan tumpahan itu justru harus dicegah sebelum terjadi. Teks pun begitu: satu huruf belum tentu satu byte, jadi "panjang" bisa berarti dua hal berbeda.',
    },
    {
      kind: 'table',
      head: ['Kebutuhan', 'Alat di Rust'],
      rows: [
        ['Bilangan bulat 0–255 (piksel, byte)', '`u8`'],
        ['Bilangan bulat -128–127', '`i8`'],
        ['Bilangan bulat sehari-hari', '`i32` (default)'],
        ['Hitungan besar / id database', '`i64` atau `u64`'],
        ['Pecahan', '`f64` (default), `f32`'],
        ['Cek overflow tanpa panic', '`checked_add`, `checked_mul`'],
        ['Konversi aman', '`From` / `Into`'],
        ['Konversi bisa gagal', '`TryFrom` / `TryInto`'],
        ['Teks jadi angka', '`str::parse`'],
        ['Panjang teks dalam huruf', '`chars().count()`'],
      ],
    },
    { kind: 'h', text: 'Integer dan float: memilih tipe' },
    {
      kind: 'p',
      text: 'Rust menuntut kamu menyebut tipe secara sadar. Ada dua keluarga: **bertanda** (`i` untuk *integer*) yang bisa negatif, dan **tak bertanda** (`u`) yang hanya nol ke atas. Angka di belakang huruf adalah jumlah bit. Kalau tidak menulis apa pun, Rust memilih `i32` untuk bilangan bulat dan `f64` untuk pecahan.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    let kecil: i8 = 127;
    let besar: i64 = 9_000_000_000;
    let piksel: u8 = 255;
    let rasio: f64 = 0.1 + 0.2;

    println!("i8  max = {}", i8::MAX);
    println!("u8  max = {}", u8::MAX);
    println!("i32 max = {}", i32::MAX);
    println!("kecil   = {kecil}");
    println!("besar   = {besar}");
    println!("piksel  = {piksel}");
    println!("0.1+0.2 = {rasio}");
    println!("sama?   = {}", rasio == 0.3);
}`,
      output: `i8  max = 127
u8  max = 255
i32 max = 2147483647
kecil   = 127
besar   = 9000000000
piksel  = 255
0.1+0.2 = 0.30000000000000004
sama?   = false`,
    },
    {
      kind: 'callout',
      tone: 'warn',
      title: 'Float bukan uang',
      text: '`0.1 + 0.2` tidak sama dengan `0.3` karena pecahan biner tidak bisa mewakili 0,1 dengan tepat. Untuk uang, simpan dalam satuan terkecil sebagai integer (rupiah, sen) atau pakai crate `rust_decimal`. Perbandingan float sebaiknya memakai selisih: `(a - b).abs() < 1e-9`.',
    },
    { kind: 'h', text: 'Batas nilai dan overflow' },
    {
      kind: 'p',
      text: 'Setiap tipe punya `MIN` dan `MAX`. Melewati batas disebut **overflow** untuk penjumlahan, dan **underflow** untuk pengurangan di bawah nol pada tipe tak bertanda. Di profil debug, Rust menangkapnya dan panic — jauh lebih baik daripada diam-diam salah.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    let mut n: u8 = 255;
    n += 1;
    println!("{n}");
}`,
      output: `thread 'main' panicked at src/main.rs:3:5:
attempt to add with overflow
note: run with \`RUST_BACKTRACE=1\` environment variable to display a backtrace`,
    },
    {
      kind: 'callout',
      tone: 'warn',
      title: 'Release berbeda',
      text: 'Dengan `cargo run --release`, overflow **tidak** panic: `255u8 + 1` menjadi `0`. Perbedaan perilaku debug dan release ini sebabnya overflow harus ditangani di kode, bukan diandalkan pada panic. Untuk memaksa pemeriksaan di release, set `overflow-checks = true` di profil `[profile.release]`.',
    },
    { kind: 'h', text: 'checked_, wrapping_, dan saturating_' },
    {
      kind: 'p',
      text: 'Rust menyediakan tiga cara eksplisit untuk menghadapi batas. Pilih sesuai maksud bisnisnya, bukan sesuai selera.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    let n: u8 = 200;

    println!("checked_add(100)    = {:?}", n.checked_add(100));
    println!("checked_add(50)     = {:?}", n.checked_add(50));
    println!("wrapping_add(100)   = {}", n.wrapping_add(100));
    println!("saturating_add(100) = {}", n.saturating_add(100));
    println!("checked_sub(255)    = {:?}", n.checked_sub(255));
    println!("saturating_sub(255) = {}", n.saturating_sub(255));
    println!("checked_div(0)      = {:?}", n.checked_div(0));
}`,
      output: `checked_add(100)    = None
checked_add(50)     = Some(250)
wrapping_add(100)   = 44
saturating_add(100) = 255
checked_sub(255)    = None
saturating_sub(255) = 0
checked_div(0)      = None`,
    },
    {
      kind: 'table',
      head: ['Keluarga', 'Hasil saat melewati batas', 'Dipakai untuk'],
      rows: [
        ['`checked_*`', '`None`, tidak panic', 'input pengguna, data dari jaringan'],
        ['`wrapping_*`', 'berputar (255 + 1 = 0)', 'hash, checksum, protokol biner'],
        ['`saturating_*`', 'berhenti di `MIN`/`MAX`', 'audio, warna, skor dengan plafon'],
        ['operator biasa', 'panic saat debug, berputar saat release', 'nilai yang sudah dijamin aman'],
      ],
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn tambah_skor(skor: u32, tambahan: u32) -> u32 {
    skor.saturating_add(tambahan)
}

fn main() {
    println!("{}", tambah_skor(99, 5));
    println!("{}", tambah_skor(u32::MAX, 1));
}`,
      output: `104
4294967295`,
    },
    { kind: 'h', text: 'Konversi: as versus From dan TryFrom' },
    {
      kind: 'p',
      text: '`as` adalah konversi paksa yang **tidak pernah gagal** dan tidak memberi tahu apa pun. Ia memotong bit pada integer dan membulatkan ke arah nol pada float. Untuk konversi yang selalu aman, pakai `From`/`Into`; untuk yang bisa gagal, pakai `TryFrom`/`TryInto` supaya kegagalannya terlihat di tipe.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    let kecil: u8 = 200;
    let lebar: u16 = kecil.into();
    println!("u8 -> u16   = {lebar}");

    println!("u16 -> u8   = {:?}", u8::try_from(lebar));
    println!("400 -> u8   = {:?}", u8::try_from(400u16));

    let x: i32 = 3;
    let y = x as f64 / 2.0;
    println!("3 / 2 = {y}");

    let negatif: i32 = -1;
    println!("-1 as u32   = {}", negatif as u32);
    println!("300.7 as u8 = {}", 300.7_f64 as u8);
}`,
      output: `u8 -> u16   = 200
u16 -> u8   = Ok(200)
400 -> u8   = Err(TryFromIntError(PosOverflow))
3 / 2 = 1.5
-1 as u32   = 4294967295
300.7 as u8 = 255`,
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Aturan praktis',
      text: 'Dari tipe kecil ke tipe besar: `into()`. Dari tipe besar ke tipe kecil: `try_from()` kecuali kamu memang sengaja memotong bit. Float ke integer dengan `as` membulatkan ke bawah dan menahan di batas (sejak Rust 1.45), tetapi tetap lebih jelas ditulis `try_from(...).unwrap_or(0)`.',
    },
    { kind: 'h', text: 'Teks menjadi angka dengan parse' },
    {
      kind: 'p',
      text: 'Input selalu datang sebagai teks. `parse` mengubahnya menjadi tipe apa pun yang mengimplementasikan `FromStr`, dan mengembalikan `Result` — jadi kegagalan wajib ditangani. `trim()` dulu, karena `"12\\n"` bukan angka yang sah.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use std::num::ParseIntError;

fn kuadrat(teks: &str) -> Result<i64, ParseIntError> {
    let n: i64 = teks.trim().parse()?;
    Ok(n * n)
}

fn main() {
    println!("{:?}", kuadrat(" 12 "));
    println!("{:?}", kuadrat("12.5"));
    println!("{:?}", kuadrat(""));

    println!("{:?}", i64::from_str_radix("ff", 16));
    println!("{:?}", "3.5".parse::<f64>());
    println!("{:?}", "juta".parse::<i64>());
}`,
      output: `Ok(144)
Err(ParseIntError { kind: InvalidDigit })
Err(ParseIntError { kind: Empty })
Ok(255)
Ok(3.5)
Err(ParseIntError { kind: InvalidDigit })`,
    },
    {
      kind: 'p',
      text: 'Perhatikan: `"12.5".parse::<i64>()` gagal karena titik bukan bagian dari integer, dan `" 12 "` berhasil karena `trim()` sudah dipanggil. Kalau kamu butuh pesan galat yang ramah, petakan variannya ke kalimat sendiri.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use std::num::ParseIntError;

fn jelaskan(galat: ParseIntError) -> String {
    match galat.kind() {
        std::num::IntErrorKind::Empty => "angka belum diisi".to_string(),
        std::num::IntErrorKind::InvalidDigit => "hanya boleh angka 0-9".to_string(),
        std::num::IntErrorKind::PosOverflow => "angkanya terlalu besar".to_string(),
        std::num::IntErrorKind::NegOverflow => "angkanya terlalu kecil".to_string(),
        lain => format!("tidak valid: {lain:?}"),
    }
}

fn main() {
    match "99999999999999999999".parse::<i64>() {
        Ok(n) => println!("ok: {n}"),
        Err(e) => println!("salah: {}", jelaskan(e)),
    }
}`,
      output: `salah: angkanya terlalu besar`,
    },
    { kind: 'h', text: 'UTF-8: char, byte, dan batas potong' },
    {
      kind: 'p',
      text: '`String` di Rust selalu UTF-8. Satu `char` adalah satu **titik kode** Unicode, dan bisa memakan 1 sampai 4 byte. Karena itu `len()` menghitung byte, bukan huruf. Ini sumber bug klasik: memotong nama pengguna dengan `&nama[0..10]` bisa panic di tengah huruf beraksen.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    let kata = "café";
    println!("len()   = {}", kata.len());
    println!("chars() = {}", kata.chars().count());
    println!("bytes   = {:?}", kata.as_bytes());
    println!("huruf   = {:?}", kata.chars().collect::<Vec<_>>());

    for (i, c) in kata.char_indices() {
        println!("{i}: {c}");
    }
}`,
      output: `len()   = 5
chars() = 4
bytes   = [99, 97, 102, 195, 169]
huruf   = ['c', 'a', 'f', 'é']
0: c
1: a
2: f
3: é`,
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    let kata = "café";
    println!("{}", &kata[2..4]);
}`,
      output: `thread 'main' panicked at src/main.rs:3:25:
end byte index 4 is not a char boundary; it is inside 'é' (bytes 3..5 of string)`,
    },
    {
      kind: 'p',
      text: 'Indeks `4` jatuh di tengah `é` yang menempati byte 3–4. Kalau maksudmu "sepuluh huruf pertama", potong lewat `chars()`; kalau maksudmu "sepuluh byte pertama", kamu hampir selalu salah.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn potong_huruf(teks: &str, maks: usize) -> &str {
    match teks.char_indices().nth(maks) {
        Some((i, _)) => &teks[..i],
        None => teks,
    }
}

fn main() {
    let kata = "café au lait";
    println!("{:?}", potong_huruf(kata, 4));
    println!("{:?}", potong_huruf(kata, 100));
    println!("{:?}", kata.get(..4)); // byte 4 ada di tengah é
    println!("{:?}", kata.get(..5));
}`,
      output: `"café"
"café au lait"
None
Some("café")`,
    },
    {
      kind: 'p',
      text: 'Kalau kamu memang harus memotong per byte, pakai `get(..n)`: hasilnya `None` bila batasnya jatuh di tengah huruf, sedangkan `&kata[..4]` langsung panic.',
    },
    {
      kind: 'callout',
      tone: 'info',
      title: 'Grapheme tidak sama dengan char',
      text: '`chars()` menghitung titik kode. Emoji keluarga seperti 👨‍👩‍👧 adalah tiga titik kode yang digabung, dan huruf beraksen bisa ditulis dua titik kode. Untuk memotong per huruf yang dilihat mata, pakai crate `unicode-segmentation` dan `graphemes(true)`.',
    },
    {
      kind: 'exercise',
      title: 'Latihan 1 — Konversi suhu',
      prompt:
        'Tulis fungsi `fahrenheit(celsius: f64) -> f64` yang mengubah Celsius ke Fahrenheit (rumus `c * 9 / 5 + 32`), lalu cetak 0, 37, dan 100 derajat dengan dua angka di belakang koma.',
      lang: 'rust',
      solution: `fn fahrenheit(celsius: f64) -> f64 {
    celsius * 9.0 / 5.0 + 32.0
}

fn main() {
    for c in [0.0, 37.0, 100.0] {
        println!("{c:>5.1} C = {:>6.2} F", fahrenheit(c));
    }
}`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 2 — Jumlahkan dengan aman',
      prompt:
        'Buat fungsi `total(nilai: &[u32]) -> Option<u32>` yang menjumlahkan semua nilai memakai `checked_add`. Kembalikan `None` kalau penjumlahan melewati `u32::MAX`. Uji dengan `[1, 2, 3]` dan dengan `[u32::MAX, 1]`.',
      lang: 'rust',
      solution: `fn total(nilai: &[u32]) -> Option<u32> {
    let mut jumlah: u32 = 0;
    for n in nilai {
        jumlah = jumlah.checked_add(*n)?;
    }
    Some(jumlah)
}

fn main() {
    println!("{:?}", total(&[1, 2, 3]));
    println!("{:?}", total(&[u32::MAX, 1]));
}`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 3 — Potong nama tanpa panic',
      prompt:
        'Buat fungsi `nama_pendek(nama: &str, maks: usize) -> String` yang mengembalikan `maks` huruf pertama (bukan byte) dan menambahkan `…` bila nama aslinya lebih panjang. Uji dengan `"Budi"` dan `"Ayu Lestari"` pada `maks = 5`.',
      lang: 'rust',
      solution: `fn nama_pendek(nama: &str, maks: usize) -> String {
    if nama.chars().count() <= maks {
        return nama.to_string();
    }
    let potong: String = nama.chars().take(maks).collect();
    format!("{potong}…")
}

fn main() {
    println!("{}", nama_pendek("Budi", 5));
    println!("{}", nama_pendek("Ayu Lestari", 5));
    println!("{}", nama_pendek("café au lait", 4));
}`,
    },
  ],
  quiz: [
    {
      q: '`u8` dapat menyimpan nilai dari berapa sampai berapa?',
      options: ['0 sampai 255', '-128 sampai 127', '0 sampai 127', '-255 sampai 255'],
      answer: 0,
      explain:
        '`u` berarti tak bertanda (tanpa negatif) dan 8 bit memberi 2^8 = 256 nilai, yaitu 0 sampai 255.',
    },
    {
      q: 'Apa hasil `255u8.wrapping_add(1)`?',
      options: ['0', '256', 'panic', 'None'],
      answer: 0,
      explain:
        '`wrapping_add` memutar kembali ke batas bawah, jadi 255 + 1 menjadi 0 tanpa panic.',
    },
    {
      q: 'Apa yang dikembalikan `200u8.checked_add(100)`?',
      options: ['`None`', '`Some(300)`', '`Some(44)`', 'panic'],
      answer: 0,
      explain:
        'Hasil 300 tidak muat di `u8`, jadi `checked_add` mengembalikan `None` alih-alih panic atau memotong bit.',
    },
    {
      q: 'Kenapa `let n: u8 = -3 as u8;` berbahaya?',
      options: [
        'Bitnya dipotong diam-diam, sehingga `n` menjadi 253',
        'Compiler menolak karena `-3` tidak muat di `u8`',
        'Program panic saat runtime karena terjadi overflow',
        'Nilainya dibulatkan ke batas terdekat, yaitu 0',
      ],
      answer: 0,
      explain:
        'Cast `as` pada integer selalu berhasil: -3 dipotong menjadi 253 pada `u8`. `u8::try_from(-3i32)` akan mengembalikan `Err`.',
    },
    {
      q: 'Tipe dari `"12".parse::<i32>()` adalah?',
      options: [
        '`Result<i32, ParseIntError>`',
        '`Option<i32>`, `None` bila teksnya bukan angka',
        '`i32`, dan panic bila teksnya bukan angka',
        '`Result<i32, String>` berisi pesan error',
      ],
      answer: 0,
      explain:
        '`parse` mengembalikan `Result`, sehingga kegagalan seperti `"12.5"` tidak diam-diam menjadi 0.',
    },
    {
      q: 'Berapa `len()` dan `chars().count()` dari `"café"`?',
      options: ['5 dan 4', '4 dan 4', '4 dan 5', '5 dan 5'],
      answer: 0,
      explain:
        '`é` memakan dua byte di UTF-8, jadi panjang byte 5 sedangkan jumlah titik kode 4. Itu sebabnya memotong dengan indeks byte bisa panic.',
    },
  ],
}
