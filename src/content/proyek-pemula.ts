import type { Chapter } from './types'

export const chProyekPemula: Chapter = {
  number: 10,
  slug: 'proyek-pemula',
  title: 'Proyek Pemula: Catatan Terminal',
  subtitle: 'Menyusun program pertama yang benar-benar dipakai: perintah ketik, daftar di memori, lalu disimpan ke berkas.',
  summary:
    'Loop perintah dengan read_line dan split_once, match untuk memilih aksi, Vec untuk menyimpan data, serta simpan dan muat berkas teks memakai std::fs.',
  minutes: 30,
  level: 'Pemula',
  goals: [
    'Membaca perintah pengguna berulang sampai `keluar` atau akhir masukan.',
    'Memecah satu baris menjadi nama perintah dan argumennya dengan `split_once`.',
    'Menyimpan daftar dinamis di `Vec` dan menangani nomor yang tidak valid.',
    'Menyimpan dan memuat data ke berkas teks memakai `std::fs` tanpa crate tambahan.',
  ],
  blocks: [
    {
      kind: 'p',
      text: 'Tukang warung tidak menghafal semua pesanan di kepala. Ia mencatat di buku: satu baris satu pesanan, dicoret kalau sudah dibayar. Aplikasi catatan bekerja persis begitu — sebuah buku kecil yang bisa dibuka, ditulisi, dicoret, dan disimpan di laci. Bab ini menyusun buku itu dari nol memakai `std` saja: tanpa crate, tanpa database, dan bisa kamu jalankan di Playground maupun `cargo run`.',
    },
    {
      kind: 'table',
      head: ['Bagian program', 'Alat'],
      rows: [
        ['Baca satu perintah', '`io::stdin().read_line(&mut s)`'],
        ['Tulis prompt tanpa newline', '`print!` + `io::stdout().flush()`'],
        ['Pisahkan perintah dan argumen', '`s.split_once(\' \')`'],
        ['Pilih aksi', '`match` pada `&str`'],
        ['Simpan daftar', '`Vec<String>`'],
        ['Ambil nomor dari perintah', '`s.parse::<usize>()`'],
        ['Tulis berkas', '`fs::write`'],
        ['Baca berkas', '`fs::read_to_string`'],
      ],
    },
    { kind: 'h', text: 'Mengenal loop perintah' },
    {
      kind: 'p',
      text: 'Program interaktif adalah loop: tampilkan prompt, baca satu baris, kerjakan, ulangi. Dua hal kecil sering terlewat pemula. Pertama, `print!` tidak langsung tampil karena stdout disangga — perlu `flush()`. Kedua, `read_line` mengembalikan jumlah byte; nilai `0` berarti pengguna menutup masukan (Ctrl+D atau `echo | program`), dan loop harus berhenti atau ia akan berputar selamanya.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use std::io::{self, Write};

fn main() {
    loop {
        print!("> ");
        io::stdout().flush().expect("gagal flush");

        let mut baris = String::new();
        if io::stdin().read_line(&mut baris).expect("gagal baca") == 0 {
            println!("selesai.");
            break;
        }

        let baris = baris.trim();
        let (perintah, sisa) = match baris.split_once(' ') {
            Some((p, s)) => (p, s.trim()),
            None => (baris, ""),
        };

        match perintah {
            "keluar" => break,
            "" => {}
            _ => println!("belum dikenal: {perintah} (sisa: {sisa:?})"),
        }
    }
}`,
      output: `> tambah beli kopi
belum dikenal: tambah (sisa: "beli kopi")
> keluar`,
    },
    {
      kind: 'p',
      text: '`split_once` memotong pada pemisah pertama saja, jadi `"tambah beli kopi"` menjadi `("tambah", "beli kopi")`. Ini lebih tepat daripada `split_whitespace`, yang akan memecah pesanan menjadi tiga kata terpisah.',
    },
    { kind: 'h', text: 'Menyimpan catatan di Vec' },
    {
      kind: 'p',
      text: '`Vec<String>` adalah daftar yang bisa tumbuh. Tiga operasi yang dibutuhkan: `push` untuk menambah di belakang, `iter().enumerate()` untuk menampilkan bernomor, dan `remove(i)` untuk membuang satu elemen sambil menggeser sisanya.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    let mut catatan: Vec<String> = Vec::new();

    catatan.push("beli kopi".to_string());
    catatan.push("belajar ownership".to_string());
    catatan.push("tidur cukup".to_string());

    for (i, c) in catatan.iter().enumerate() {
        println!("{}. {c}", i + 1);
    }

    let dibuang = catatan.remove(0);
    println!("dibuang: {dibuang}");
    println!("jumlah sekarang = {}", catatan.len());
}`,
      output: `1. beli kopi
2. belajar ownership
3. tidur cukup
dibuang: beli kopi
jumlah sekarang = 2`,
    },
    {
      kind: 'callout',
      tone: 'warn',
      title: 'Nomor tampilan bukan indeks',
      text: 'Kamu menampilkan `i + 1` supaya pengguna melihat nomor 1, 2, 3, tetapi `remove` memakai indeks mulai 0. Konversi balik hanya setelah nomor divalidasi: `n >= 1 && n <= catatan.len()`. Tanpa itu, `hapus 0` akan mengurangi nol dengan satu dan panic karena underflow.',
    },
    { kind: 'h', text: 'Tambah, daftar, dan hapus' },
    {
      kind: 'p',
      text: 'Sekarang semua bagian disatukan. Perhatikan `if` di sisi pola — ia disebut **guard**, dan membuat cabang hanya aktif bila syaratnya benar. Tanpa guard, `tambah` dengan pesan kosong akan menyimpan baris kosong.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use std::io::{self, Write};

fn cetak(catatan: &[String]) {
    if catatan.is_empty() {
        println!("(belum ada catatan)");
    }
    for (i, c) in catatan.iter().enumerate() {
        println!("{}. {c}", i + 1);
    }
}

fn main() {
    let mut catatan: Vec<String> = Vec::new();

    loop {
        print!("> ");
        io::stdout().flush().expect("gagal flush");

        let mut baris = String::new();
        if io::stdin().read_line(&mut baris).expect("gagal baca") == 0 {
            break;
        }

        let baris = baris.trim();
        let (perintah, sisa) = match baris.split_once(' ') {
            Some((p, s)) => (p, s.trim()),
            None => (baris, ""),
        };

        match perintah {
            "tambah" if !sisa.is_empty() => {
                catatan.push(sisa.to_string());
                println!("ditambah: {sisa}");
            }
            "daftar" => cetak(&catatan),
            "hapus" => match sisa.parse::<usize>() {
                Ok(n) if n >= 1 && n <= catatan.len() => {
                    println!("dihapus: {}", catatan.remove(n - 1));
                }
                _ => println!("nomor tidak valid: {sisa}"),
            },
            "keluar" => break,
            "" => {}
            _ => println!("perintah tidak dikenal: {perintah}"),
        }
    }

    println!("selesai. {} catatan tidak disimpan", catatan.len());
}`,
      output: `> tambah beli kopi
ditambah: beli kopi
> tambah belajar ownership
ditambah: belajar ownership
> daftar
1. beli kopi
2. belajar ownership
> hapus 1
dihapus: beli kopi
> daftar
1. belajar ownership
> hapus 9
nomor tidak valid: 9
> keluar
selesai. 1 catatan tidak disimpan`,
    },
    { kind: 'h', text: 'Simpan dan muat berkas teks' },
    {
      kind: 'p',
      text: 'Catatan di memori hilang saat program ditutup. Format paling sederhana untuk satu daftar teks adalah satu baris satu catatan. `vec.join("\\n")` menyusun isi berkas, dan `isi.lines()` memecahnya kembali. Yang perlu diingat: berkas teks selalu diakhiri newline agar `cat` di terminal tetap rapi.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use std::fs;
use std::io;

const BERKAS: &str = "catatan.txt";

fn muat() -> io::Result<Vec<String>> {
    match fs::read_to_string(BERKAS) {
        Ok(isi) => Ok(isi.lines().map(str::to_string).collect()),
        Err(e) if e.kind() == io::ErrorKind::NotFound => Ok(Vec::new()),
        Err(e) => Err(e),
    }
}

fn simpan(catatan: &[String]) -> io::Result<()> {
    let mut isi = catatan.join("\\n");
    if !isi.is_empty() {
        isi.push('\\n');
    }
    fs::write(BERKAS, isi)
}

fn main() -> io::Result<()> {
    let mut catatan = muat()?;
    println!("{} catatan dimuat", catatan.len());

    if catatan.is_empty() {
        catatan.push("beli kopi".to_string());
        catatan.push("belajar ownership".to_string());
    }
    simpan(&catatan)?;

    print!("{}", fs::read_to_string(BERKAS)?);
    Ok(())
}`,
      output: `$ cargo run
0 catatan dimuat
beli kopi
belajar ownership
$ cargo run
2 catatan dimuat
beli kopi
belajar ownership`,
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Berkas belum ada bukan galat',
      text: 'Pada jalan pertama, `catatan.txt` belum ada dan `read_to_string` mengembalikan `ErrorKind::NotFound`. Itu bukan kegagalan — anggap saja daftar kosong. Galat lain, seperti izin ditolak, tetap diteruskan ke pemanggil.',
    },
    { kind: 'h', text: 'Mencoba semuanya dan merawatnya' },
    {
      kind: 'p',
      text: 'Menyambungkan penyimpanan ke loop hanya butuh tiga baris: muat sebelum loop, simpan setelah setiap perubahan, dan kembalikan `Ok(())` di akhir. Menyimpan di setiap perubahan lebih aman daripada hanya saat `keluar`, karena pengguna bisa menutup terminal kapan saja.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs (potongan)',
      code: `fn main() -> io::Result<()> {
    let mut catatan = muat()?;

    loop {
        // ... baca perintah seperti sebelumnya ...

        match perintah {
            "tambah" if !sisa.is_empty() => {
                catatan.push(sisa.to_string());
                simpan(&catatan)?;
            }
            "hapus" => match sisa.parse::<usize>() {
                Ok(n) if n >= 1 && n <= catatan.len() => {
                    catatan.remove(n - 1);
                    simpan(&catatan)?;
                }
                _ => println!("nomor tidak valid: {sisa}"),
            },
            "keluar" => break,
            _ => {}
        }
    }

    Ok(())
}`,
    },
    {
      kind: 'ul',
      items: [
        'Uji dengan `echo "daftar" | cargo run` untuk memastikan program berhenti saat masukan habis.',
        'Periksa isi berkas setelah menambah catatan: `cat catatan.txt`.',
        'Coba `hapus 0` dan `hapus abc`; keduanya harus menghasilkan pesan, bukan panic.',
        'Jalankan `cargo clippy` — ia akan menyarankan `str::to_string` alih-alih `String::from`, dan keduanya sama benar.',
      ],
    },
    {
      kind: 'exercise',
      title: 'Latihan 1 — Perintah cari',
      prompt:
        'Tambahkan cabang `cari <kata>` yang mencetak semua catatan yang mengandung kata itu tanpa membedakan huruf besar-kecil. Catatan yang cocok ditampilkan dengan nomornya seperti pada `daftar`.',
      lang: 'rust',
      solution: `fn cari(catatan: &[String], kata: &str) {
    let kunci = kata.to_lowercase();
    let mut ketemu = 0;
    for (i, c) in catatan.iter().enumerate() {
        if c.to_lowercase().contains(&kunci) {
            println!("{}. {c}", i + 1);
            ketemu += 1;
        }
    }
    if ketemu == 0 {
        println!("tidak ada yang cocok dengan {kata:?}");
    }
}

fn main() {
    let catatan = vec![
        "beli kopi".to_string(),
        "Belajar Ownership".to_string(),
        "tidur cukup".to_string(),
    ];
    cari(&catatan, "BELI");
    cari(&catatan, "kopi");
    cari(&catatan, "drakor");
}`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 2 — Tandai selesai',
      prompt:
        'Ubah catatan menjadi struct `Catatan { isi: String, selesai: bool }`. Tambahkan fungsi `tandai(daftar: &mut [Catatan], nomor: usize) -> Result<(), String>` yang membalik status, dan menolak nomor 0 atau di luar rentang dengan pesan galat. Cetak daftar dengan tanda `[x]` atau `[ ]`.',
      lang: 'rust',
      solution: `struct Catatan {
    isi: String,
    selesai: bool,
}

fn tandai(daftar: &mut [Catatan], nomor: usize) -> Result<(), String> {
    if nomor == 0 {
        return Err("nomor mulai dari 1".to_string());
    }
    let c = daftar
        .get_mut(nomor - 1)
        .ok_or_else(|| format!("nomor {nomor} tidak ada"))?;
    c.selesai = !c.selesai;
    Ok(())
}

fn main() {
    let mut daftar = vec![
        Catatan { isi: "beli kopi".to_string(), selesai: false },
        Catatan { isi: "belajar rust".to_string(), selesai: true },
    ];

    println!("{:?}", tandai(&mut daftar, 1));
    println!("{:?}", tandai(&mut daftar, 0));
    println!("{:?}", tandai(&mut daftar, 9));

    for c in &daftar {
        let tanda = if c.selesai { "x" } else { " " };
        println!("[{tanda}] {}", c.isi);
    }
}`,
    },
  ],
  quiz: [
    {
      q: 'Kenapa `print!("> ")` perlu diikuti `io::stdout().flush()`?',
      options: [
        'Karena stdout disangga, jadi prompt bisa belum tampil saat program menunggu masukan',
        'Karena `print!` menulis ke stderr dan harus dialihkan dulu',
        'Karena `flush` mengosongkan masukan lama yang tersisa di stdin',
        'Karena tanpa `flush` compiler menganggap hasil `print!` tidak dipakai',
      ],
      answer: 0,
      explain:
        'Stdout disangga dan baru dikirim saat ada newline atau saat buffer penuh. Tanpa `flush`, prompt baru muncul setelah pengguna menekan Enter.',
    },
    {
      q: 'Apa artinya `read_line` mengembalikan nilai 0?',
      options: [
        'Masukan sudah habis (EOF)',
        'Pengguna menekan Enter tanpa mengetik apa pun',
        'Baris yang dibaca berisi angka 0',
        'Terjadi galat, tetapi pesannya disembunyikan',
      ],
      answer: 0,
      explain:
        'Nilai 0 adalah tanda akhir masukan. Tanpa memeriksanya, loop akan terus berjalan dengan baris kosong.',
    },
    {
      q: 'Apa hasil `"tambah beli kopi".split_once(\' \')`?',
      options: [
        '`Some(("tambah", "beli kopi"))`',
        '`Some(("tambah", " beli kopi"))`',
        '`Some(["tambah", "beli", "kopi"])`',
        '`Some(("tambah beli", "kopi"))`',
      ],
      answer: 0,
      explain:
        '`split_once` hanya memotong pada pemisah pertama, sehingga sisa baris tetap utuh sebagai argumen.',
    },
    {
      q: 'Kenapa `catatan.remove(n - 1)` bisa panic kalau `n` tidak diperiksa?',
      options: [
        'Karena `n` bisa bernilai 0 atau melebihi jumlah catatan yang ada',
        'Karena `remove` menggeser elemen dan membuat indeks lama tidak sah',
        'Karena `remove` hanya boleh dipanggil pada vektor yang sudah diurutkan',
        'Karena `n` bertipe `i32`, sedangkan indeks harus `usize`',
      ],
      answer: 0,
      explain:
        'Pada `usize`, `0 - 1` underflow dan panic di debug; indeks `>= len` juga panic. Karena itu nomor divalidasi lebih dulu.',
    },
    {
      q: 'Cara menangani berkas yang belum pernah dibuat dengan rapi?',
      options: [
        'Cocokkan `ErrorKind::NotFound` dan mulai dari daftar kosong',
        'Panggil `unwrap()` supaya pengguna tahu berkasnya tidak ada',
        'Buat berkas kosong dengan `fs::write` setiap kali program dimulai',
        'Ubah semua galat menjadi daftar kosong dengan `unwrap_or_default()`',
      ],
      answer: 0,
      explain:
        'Berkas yang belum ada adalah keadaan normal pada jalan pertama. Galat lain tetap diteruskan agar tidak tersembunyi.',
    },
    {
      q: 'Kenapa `fn main() -> io::Result<()>` berguna di sini?',
      options: [
        'Agar operator `?` bisa dipakai di dalam `main`',
        'Agar galat I/O dicetak dalam bahasa yang dipahami pengguna',
        'Agar berkas otomatis ditutup dan disimpan saat program selesai',
        'Agar program tetap berjalan walaupun terjadi galat I/O',
      ],
      answer: 0,
      explain:
        'Dengan tipe hasil itu, `?` meneruskan galat I/O keluar dari `main`, yang akan mencetaknya ke stderr dan memberi exit code bukan nol.',
    },
  ],
}
