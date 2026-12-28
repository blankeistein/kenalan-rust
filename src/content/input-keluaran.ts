import type { Chapter } from './types'

export const chInputKeluaran: Chapter = {
  number: 4,
  slug: 'input-keluaran',
  title: 'Input, Output, dan Format Teks',
  subtitle: 'Membaca ketikan pengguna, mengubahnya jadi angka, dan mencetak hasil yang rapi.',
  summary:
    'read_line, trim, parse dan turbofish, pengatur lebar format!, Debug vs Display, eprintln!, exit code, dan membaca sampai EOF.',
  minutes: 20,
  level: 'Pemula',
  goals: [
    'Membaca satu baris dari stdin dan membuang newline-nya dengan `trim`.',
    'Mengubah teks menjadi angka memakai `parse` dan memilih tipe dengan turbofish.',
    'Menata keluaran dengan pengatur lebar, presisi, isi, dan perataan.',
    'Menulis pesan galat ke stderr dan mengembalikan exit code yang benar.',
  ],
  blocks: [
    {
      kind: 'p',
      text: 'Bayangkan kasir di warung: pelanggan menyebut pesanan, kasir menuliskannya, lalu menghitung total. Program yang berguna hampir selalu melakukan tiga hal yang sama — **membaca** masukan, **mengolahnya**, lalu **mencetak** hasil. Sampai bab ini semua contoh kita mencetak angka yang sudah ditulis di kode; sekarang program mulai mendengarkan.',
    },
    {
      kind: 'table',
      head: ['Kebutuhan', 'Alat di std'],
      rows: [
        ['Baca satu baris', '`io::stdin().read_line(&mut s)`'],
        ['Baca baris sampai habis', '`stdin.lock().lines()`'],
        ['Buang spasi dan newline', '`s.trim()`'],
        ['Teks jadi angka', '`s.parse::<i32>()`'],
        ['Cetak ke stdout', '`println!`, `print!`'],
        ['Cetak pesan galat', '`eprintln!` (stderr)'],
        ['Kode keluar program', '`std::process::ExitCode`'],
      ],
    },
    { kind: 'h', text: 'Membaca satu baris dengan read_line' },
    {
      kind: 'p',
      text: '`read_line` menerima `&mut String` dan **menambahkan** isi baris ke sana, bukan menggantinya. Karena itu variabelnya harus `mut`, dan kita membuat `String::new()` lebih dulu.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use std::io;

fn main() {
    println!("Siapa namamu?");

    let mut nama = String::new();
    io::stdin()
        .read_line(&mut nama)
        .expect("gagal membaca stdin");

    let nama = nama.trim();
    println!("Halo, {nama}! Panjang: {} huruf", nama.chars().count());
}`,
      output: `Siapa namamu?
Budi
Halo, Budi! Panjang: 4 huruf`,
    },
    {
      kind: 'p',
      text: 'Baris "Budi" pada keluaran di atas bukan hasil `println!` — itu terminal yang menggemakan ketikanmu. Yang dicetak program hanya dua baris terakhir.',
    },
    {
      kind: 'callout',
      tone: 'warn',
      title: 'Kenapa trim wajib',
      text: 'Enter ikut terbaca. Isi `nama` sebenarnya `"Budi\\n"`, sehingga `nama == "Budi"` bernilai `false` dan `parse` gagal dengan `InvalidDigit`. `trim()` membuang spasi, tab, dan newline di kedua ujung.',
    },
    { kind: 'h', text: 'Teks menjadi angka: parse dan turbofish' },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use std::io;

fn main() {
    let mut teks = String::new();
    io::stdin().read_line(&mut teks).unwrap();

    // turbofish memilih tipe hasil parse
    let angka = teks.trim().parse::<i32>().unwrap();
    println!("{angka} x 2 = {}", angka * 2);
    println!("kuadrat: {}", angka.pow(2));
}`,
      output: `21
21 x 2 = 42
kuadrat: 441`,
    },
    {
      kind: 'p',
      text: '`parse` mengembalikan `Result<T, ParseIntError>`, jadi tipenya bisa ditebak dari konteks. Dua bentuk ini setara:',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    let a: u32 = "7".parse().unwrap();       // tipe dari anotasi
    let b = "8".parse::<u32>().unwrap();     // tipe dari turbofish
    let c = "2.5".parse::<f64>().unwrap();
    println!("{} {} {}", a + b, c * 2.0, a as f64 / 2.0);
}`,
      output: `15 5 3.5`,
    },
    {
      kind: 'callout',
      tone: 'warn',
      title: 'Kalau salah: lupa trim',
      text: 'Input `21` lalu `teks.parse::<i32>().unwrap()` gagal: `called Result::unwrap() on an Err value: ParseIntError { kind: InvalidDigit }`. Penyebabnya newline di ujung, bukan angkanya. Selalu `trim()` sebelum `parse`.',
    },
    {
      kind: 'p',
      text: 'Jangan pakai `unwrap` di program yang menerima ketikan orang. Tangani galatnya dengan `match` atau `if let`:',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use std::io;

fn main() {
    let mut teks = String::new();
    io::stdin().read_line(&mut teks).unwrap();

    match teks.trim().parse::<u32>() {
        Ok(n) => println!("akar kuadrat terdekat: {}", (n as f64).sqrt()),
        Err(e) => eprintln!("bukan bilangan bulat positif: {e}"),
    }
}`,
      output: `tujuh
bukan bilangan bulat positif: invalid digit found in string`,
    },
    { kind: 'h', text: 'Menata keluaran dengan format!' },
    {
      kind: 'p',
      text: 'Di dalam `{}` kamu bisa menulis **pengatur**: isi, perataan, lebar, dan presisi. Sintaksnya `{:[isi][perataan][lebar][.presisi]}`. Isi `0` menambahkan nol di depan, `<` kiri, `>` kanan, `^` tengah.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    let nama = "Rust";
    println!("|{:>10}|", nama);
    println!("|{:<10}|", nama);
    println!("|{:^10}|", nama);
    println!("|{:0>5}|", 42);
    println!("{:.2}", 7.5);
    println!("{:08.3}", 3.14159);
    println!("{nama} belajar {bahasa}", bahasa = "Rust");
}`,
      output: `|      Rust|
|Rust      |
|   Rust   |
|00042|
7.50
0003.142
Rust belajar Rust`,
    },
    {
      kind: 'table',
      head: ['Pengatur', 'Arti', 'Contoh hasil'],
      rows: [
        ['`{:>8}`', 'rata kanan, lebar 8', '`      42`'],
        ['`{:<8}`', 'rata kiri, lebar 8', '`42      `'],
        ['`{:^8}`', 'rata tengah', '`   42   `'],
        ['`{:08}`', 'isi nol, lebar 8', '`00000042`'],
        ['`{:.3}`', 'tiga angka di belakang koma', '`1.500`'],
        ['`{:e}`', 'notasi ilmiah', '`1.5e0`'],
      ],
    },
    {
      kind: 'p',
      text: 'Lebar juga bisa diambil dari argumen: `{:1$}` memakai argumen kedua sebagai lebar. Fitur ini jarang dipakai, tetapi berguna saat membuat tabel yang lebarnya dihitung saat runtime.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    let data = [("apel", 12_000), ("jeruk", 8_500), ("mangga", 20_000)];
    println!("{:<8} {:>10}", "buah", "harga");
    for (nama, harga) in data {
        println!("{:<8} {:>10}", nama, harga);
    }
    println!("{:-<28}", "");
}`,
      output: `buah          harga
apel          12000
jeruk          8500
mangga        20000
----------------------------`,
    },
    { kind: 'h', text: 'Debug dan Display' },
    {
      kind: 'p',
      text: '`{}` memakai trait `Display` — untuk dilihat manusia. `{:?}` memakai `Debug` — untuk programmer. Tipe bawaan mengimplementasikan keduanya; struct buatanmu tidak, sampai kamu menurunkan `Debug`.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `#[derive(Debug)]
struct Titik {
    x: i32,
    y: i32,
}

fn main() {
    let t = Titik { x: 3, y: -1 };
    println!("{:?}", t);
    println!("{:#?}", t);
    println!("{}", vec![1, 2, 3].len());
}`,
      output: `Titik { x: 3, y: -1 }
Titik {
    x: 3,
    y: -1,
}
3`,
    },
    {
      kind: 'callout',
      tone: 'warn',
      title: 'Kalau salah: {} pada struct',
      text: '`println!("{}", t)` pada struct di atas ditolak: `error[E0277]: `Titik` doesn\'t implement `std::fmt::Display``. `#[derive(Debug)]` hanya menurunkan `Debug`. Untuk `Display`, tulis implementasi `fmt` manual — caranya di bab [[bab:trait-lanjut]].',
    },
    { kind: 'h', text: 'Menulis ke stderr dan exit code' },
    {
      kind: 'p',
      text: 'Pesan galat tidak boleh masuk stdout: kalau keluaran program dipipe ke program lain, pesan galat akan merusak data. `eprintln!` menulis ke stderr. Kode keluar memberi tahu shell (dan CI) apakah program berhasil.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use std::process::ExitCode;

fn main() -> ExitCode {
    match std::env::args().nth(1) {
        Some(nama) => {
            println!("Halo, {nama}");
            ExitCode::SUCCESS
        }
        None => {
            eprintln!("pemakaian: sapaan <nama>");
            ExitCode::FAILURE
        }
    }
}`,
      output: `$ cargo run -- Budi
Halo, Budi
$ cargo run
pemakaian: sapaan <nama>
$ echo $?
1`,
    },
    {
      kind: 'p',
      text: '`ExitCode::SUCCESS` bernilai 0, `ExitCode::FAILURE` bernilai 1. Varian `ExitCode::from(2)` memberi kode lain. Mengembalikan `ExitCode` dari `main` adalah cara yang lebih rapi daripada memanggil `std::process::exit`, karena destructor tetap berjalan.',
    },
    { kind: 'h', text: 'Membaca sampai akhir masukan' },
    {
      kind: 'p',
      text: 'Program yang membaca dari pipe atau berkas tidak tahu berapa baris yang akan datang. `lines()` berhenti sendiri saat stdin tertutup (EOF), jadi `for` di atasnya adalah pola yang benar.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use std::io::{self, BufRead};

fn main() {
    let stdin = io::stdin();
    let (mut baris, mut total) = (0u32, 0i64);

    for hasil in stdin.lock().lines() {
        let teks = hasil.expect("baris bukan UTF-8 valid");
        let teks = teks.trim();
        if teks.is_empty() {
            continue;
        }
        baris += 1;
        if let Ok(n) = teks.parse::<i64>() {
            total += n;
        }
    }

    println!("{baris} baris, jumlah = {total}");
}`,
      output: `$ printf '10\\n20\\nabc\\n\\n5\\n' | cargo run -q
4 baris, jumlah = 35`,
    },
    {
      kind: 'ul',
      items: [
        '`lines()` membuang newline; `read_line` tidak. Itu sebabnya contoh ini tidak perlu `trim` untuk newline.',
        '`stdin.lock()` menghindari penguncian berulang di setiap baris.',
        'Baris kosong dilewati, dan baris bukan angka tidak menambah total tetapi tetap dihitung sebagai baris.',
      ],
    },
    {
      kind: 'exercise',
      title: 'Latihan 1 — Konversi suhu',
      prompt:
        'Baca satu baris berisi suhu dalam Celsius (boleh pecahan seperti `36.5`), ubah ke Fahrenheit dengan rumus `f = c * 9/5 + 32`, lalu cetak dengan dua angka di belakang koma. Tangani masukan tidak valid tanpa panic.',
      lang: 'rust',
      solution: `use std::io;

fn main() {
    println!("Suhu Celsius:");
    let mut teks = String::new();
    io::stdin().read_line(&mut teks).unwrap();

    match teks.trim().parse::<f64>() {
        Ok(c) => println!("{c:.1} C = {:.2} F", c * 9.0 / 5.0 + 32.0),
        Err(_) => eprintln!("masukkan angka, misalnya 36.5"),
    }
}`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 2 — Tabel nilai rapi',
      prompt:
        'Cetak tabel tiga baris berisi nama (rata kiri, lebar 10) dan nilai (rata kanan, lebar 5, satu desimal). Data: ("Ani", 87.25), ("Budi", 90.0), ("Citra", 78.5). Tambahkan garis pemisah sepanjang 16 karakter memakai `-`.',
      lang: 'rust',
      solution: `fn main() {
    let data = [("Ani", 87.25), ("Budi", 90.0), ("Citra", 78.5)];
    println!("{:<10}{:>5}", "nama", "nilai");
    println!("{:-<16}", "");
    for (nama, nilai) in data {
        println!("{nama:<10}{nilai:>5.1}");
    }
}`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 3 — Penjumlah angka sampai EOF',
      prompt:
        'Baca semua baris dari stdin. Setiap baris harus berupa bilangan bulat; baris yang bukan angka dilaporkan ke stderr dengan nomor barisnya. Di akhir, cetak jumlah angka yang valid dan totalnya ke stdout, lalu keluar dengan kode 1 bila ada baris tidak valid.',
      lang: 'rust',
      solution: `use std::io::{self, BufRead};
use std::process::ExitCode;

fn main() -> ExitCode {
    let stdin = io::stdin();
    let (mut valid, mut total, mut ada_galat) = (0u32, 0i64, false);

    for (i, hasil) in stdin.lock().lines().enumerate() {
        let teks = hasil.expect("baris bukan UTF-8 valid");
        let teks = teks.trim();
        if teks.is_empty() {
            continue;
        }
        match teks.parse::<i64>() {
            Ok(n) => {
                valid += 1;
                total += n;
            }
            Err(_) => {
                eprintln!("baris {}: {teks:?} bukan bilangan bulat", i + 1);
                ada_galat = true;
            }
        }
    }

    println!("{valid} angka, total = {total}");
    if ada_galat { ExitCode::FAILURE } else { ExitCode::SUCCESS }
}`,
    },
  ],
  quiz: [
    {
      q: 'Kenapa `nama` harus `mut` sebelum dipakai di `read_line(&mut nama)`?',
      options: [
        'Karena `read_line` menambahkan teks ke `String` yang sudah ada',
        'Karena semua `String` wajib dideklarasikan `mut`',
        'Karena `read_line` mengganti `nama` dengan `String` baru yang dikembalikannya',
        'Karena reference ke variabel lokal selalu harus mutable',
      ],
      answer: 0,
      explain:
        '`read_line` mengambil `&mut String` dan meng-append baris berikutnya ke sana. Tanpa `mut`, compiler menolak meminjam secara mutable.',
    },
    {
      q: 'Apa isi variabel setelah `io::stdin().read_line(&mut s)` bila pengguna mengetik `halo` lalu Enter?',
      options: [
        '`"halo"`',
        '`"halo\\n"`',
        '`"\\nhalo"`',
        '`"halo\\0"`',
      ],
      answer: 1,
      explain:
        'Newline ikut terbaca. Itu sebabnya kita memanggil `trim()` sebelum membandingkan atau mem-parse.',
    },
    {
      q: 'Apa fungsi `::<i32>` pada `teks.parse::<i32>()`?',
      options: [
        'Menentukan tipe hasil parse secara eksplisit',
        'Membatasi hasil parse maksimal 32 karakter',
        'Mengubah teks menjadi angka tanpa kemungkinan gagal',
        'Memaksa parse berjalan saat kompilasi, bukan saat runtime',
      ],
      answer: 0,
      explain:
        'Turbofish memberi argumen tipe eksplisit. Tanpa itu, compiler harus bisa menebak tipe dari pemakaian berikutnya.',
    },
    {
      q: 'Galat apa yang muncul bila `parse::<i32>()` dijalankan pada `"21\\n"`?',
      options: [
        'Tidak ada, hasilnya 21 karena newline diabaikan',
        '`ParseIntError { kind: InvalidDigit }`',
        '`ParseIntError { kind: Empty }` karena baris berakhir',
        '`ParseIntError { kind: PosOverflow }` karena teksnya terlalu panjang',
      ],
      answer: 1,
      explain:
        '`parse` tidak mengabaikan spasi di ujung, jadi newline membuat seluruh teks dianggap bukan angka.',
    },
    {
      q: 'Format mana yang mencetak `42` selebar 6 karakter dengan nol di depan?',
      options: ['`{:06}`', '`{:6}`', '`{:0.6}`', '`{:<06}`'],
      answer: 0,
      explain:
        '`0` adalah karakter isi, `6` adalah lebar. `{:6}` memakai spasi, `{:0.6}` adalah presisi untuk pecahan.',
    },
    {
      q: 'Apa beda `{}` dan `{:?}`?',
      options: [
        '`{}` memakai trait `Display`, `{:?}` memakai trait `Debug`',
        '`{}` untuk angka dan teks, `{:?}` untuk koleksi seperti `Vec`',
        '`{}` dicek saat kompilasi, `{:?}` baru dicek saat runtime',
        '`{:?}` mencetak ke stderr, sedangkan `{}` mencetak ke stdout',
      ],
      answer: 0,
      explain:
        '`Display` ditulis manual dan biasanya rapi; `Debug` bisa diturunkan dengan `#[derive(Debug)]` dan menampilkan struktur data apa adanya.',
    },
    {
      q: 'Kenapa pesan galat sebaiknya dicetak dengan `eprintln!`?',
      options: [
        'Agar tidak mengotori stdout yang mungkin dipipe ke program lain',
        'Karena `eprintln!` tidak disangga sehingga selalu lebih cepat',
        'Karena `eprintln!` otomatis menghentikan program setelah mencetak',
        'Karena shell hanya menampilkan pesan yang datang dari stderr',
      ],
      answer: 0,
      explain:
        'stdout adalah saluran data, stderr saluran diagnostik. Mencampurnya membuat keluaran tidak bisa diproses otomatis.',
    },
    {
      q: 'Apa arti `ExitCode::FAILURE` bagi shell?',
      options: [
        'Kode keluar 1',
        'Kode keluar 0',
        'Kode keluar -1',
        'Program dijalankan ulang',
      ],
      answer: 0,
      explain:
        '`FAILURE` dipetakan ke 1, `SUCCESS` ke 0. Shell dan CI memakai angka ini untuk menentukan langkah berikutnya.',
    },
    {
      q: 'Kapan `for baris in stdin.lock().lines()` berhenti?',
      options: [
        'Saat pengguna menekan Enter pada baris kosong',
        'Saat stdin mencapai EOF, misalnya lewat Ctrl+D',
        'Saat baris yang dibaca tidak bisa diubah menjadi angka',
        'Saat buffer 8 KB pertama sudah terisi penuh',
      ],
      answer: 1,
      explain:
        '`lines()` menghasilkan `Option<Result<String>>`; ia mengembalikan `None` ketika tidak ada lagi data, dan itu menutup `for`.',
    },
    {
      q: 'Kenapa mengembalikan `ExitCode` dari `main` lebih baik daripada memanggil `std::process::exit`?',
      options: [
        'Karena destructor tetap dijalankan sebelum program berakhir',
        'Karena `process::exit` selalu mengirim kode 0 ke shell',
        'Karena `ExitCode` bisa memuat pesan error untuk ditampilkan shell',
        'Karena `process::exit` baru berjalan setelah semua thread lain selesai',
      ],
      answer: 0,
      explain:
        '`process::exit` langsung menghentikan proses tanpa menjalankan destructor. Mengembalikan nilai membiarkan `main` selesai dengan normal.',
    },
  ],
}
