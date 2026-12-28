import type { Chapter } from './types'

export const chSerdeIo: Chapter = {
  number: 15,
  slug: 'serde-io',
  title: 'File, Argumen, & serde',
  subtitle: 'Membaca dunia luar: berkas, argumen CLI, dan data JSON yang aman.',
  summary:
    'Membaca dan menulis berkas, menyusun path, mengambil argumen CLI, merapikan error dengan ?, serta serialisasi JSON memakai serde.',
  minutes: 32,
  level: 'Mahir',
  goals: [
    'Membaca dan menulis berkas dengan `std::fs` dan `?`.',
    'Menyusun path dengan `Path`/`PathBuf` tanpa menyambung string.',
    'Mengambil argumen program dengan `env::args` dan menangani input salah.',
    'Memetakan error berbeda ke satu tipe error dan memakai `serde` untuk JSON.',
  ],
  blocks: [
    { kind: 'h', text: 'Kenapa ini penting' },
    {
      kind: 'p',
      text: 'Hampir semua program sampai bab ini hidup di dalam memorinya sendiri. Program sungguhan harus **membaca dan menulis**: berkas konfigurasi, data pengguna, argumen terminal. Bayangkan koki yang baru belajar memasak: sehebat apa pun tekniknya, tanpa bahan dari pasar tidak ada yang bisa disajikan. I/O adalah pasar itu — dan di sinilah hal-hal berjalan salah: berkas tidak ada, izin ditolak, JSON rusak, argumen kurang.',
    },
    {
      kind: 'p',
      text: 'Rust tidak menyembunyikan kemungkinan gagal itu. Setiap operasi I/O mengembalikan `Result`, dan `?` membuat penanganannya tetap ringkas.',
    },
    {
      kind: 'table',
      head: ['Kebutuhan', 'Alat'],
      rows: [
        ['Baca seluruh berkas teks', '`fs::read_to_string(path)`'],
        ['Tulis berkas', '`fs::write(path, isi)`'],
        ['Cek berkas ada', '`Path::exists()`'],
        ['Gabung path dengan aman', '`Path::join` / `PathBuf::push`'],
        ['Ambil argumen CLI', '`std::env::args().skip(1)`'],
        ['Satu tipe error campuran', '`Box<dyn Error>` atau enum error sendiri'],
        ['JSON', 'crate `serde_json` + derive `Serialize`/`Deserialize`'],
        ['Format lain', 'crate `toml`, `csv`, `ron`, `bincode`'],
      ],
    },
    { kind: 'h', text: 'Membaca dan menulis berkas' },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use std::fs;

fn main() -> Result<(), std::io::Error> {
    fs::write("catatan.txt", "halo\\nbaris kedua\\n")?;

    let isi = fs::read_to_string("catatan.txt")?;
    print!("{isi}");

    for (nomor, baris) in isi.lines().enumerate() {
        println!("{nomor}: {baris}");
    }
    Ok(())
}`,
      output: `halo
baris kedua
0: halo
1: baris kedua`,
    },
    {
      kind: 'p',
      text: '`fs::write` membuat atau menimpa berkas, `fs::read_to_string` membaca semuanya menjadi `String` (gagal bila isinya bukan UTF-8). Untuk berkas besar, buka dengan `File::open` dan bungkus `BufReader` supaya tidak dimuat sekaligus.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'Berkas tidak ada',
      code: `use std::fs;

fn main() -> Result<(), std::io::Error> {
    let isi = fs::read_to_string("tidak-ada.txt")?;
    println!("{isi}");
    Ok(())
}`,
      output: `Error: Os { code: 2, kind: NotFound, message: "No such file or directory" }`,
    },
    {
      kind: 'p',
      text: 'Itu yang dicetak `main` ketika mengembalikan `Err`: tipe error di-`Debug`-kan. Untuk pengguna, kamu biasanya ingin pesan yang lebih ramah — tangkap sendiri dengan `if let Err(e) = ...`.',
    },
    { kind: 'h', text: 'Path, bukan string' },
    {
      kind: 'p',
      text: 'Jangan menyambung path dengan `format!("{dir}/{}", nama)`: pemisah path berbeda per sistem. `PathBuf` menangani ini dan menyediakan bagian-bagian yang berguna.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use std::path::{Path, PathBuf};

fn main() {
    let p = Path::new("data/buku.csv");
    println!("{:?}", p.file_stem());
    println!("{:?}", p.extension());
    println!("{:?}", p.parent());

    let mut tujuan = PathBuf::from("data");
    tujuan.push("laporan");
    tujuan.set_extension("txt");
    println!("{}", tujuan.display());

    println!("ada? {}", p.exists());
}`,
      output: `Some("buku")
Some("csv")
Some("data")
data/laporan.txt
ada? false`,
    },
    { kind: 'h', text: 'Argumen dari terminal' },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use std::env;

fn main() {
    let args: Vec<String> = env::args().collect();
    let program = args.first().map(String::as_str).unwrap_or("program");
    println!("program = {program}");

    match args.get(1) {
        Some(nama) => println!("halo, {nama}"),
        None => {
            println!("pakai: {program} <nama>");
            std::process::exit(2);
        }
    }
}`,
      output: `program = ./argumen
halo, Budi`,
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Jangan pakai `args[1]` langsung',
      text: 'Mengindeks `args[1]` akan panic bila pengguna tidak memberi argumen. Selalu pakai `args.get(1)` yang mengembalikan `Option`, seperti pada contoh di atas.',
    },
    { kind: 'h', text: 'Satu error untuk banyak sumber' },
    {
      kind: 'p',
      text: 'Membaca berkas menghasilkan `io::Error`, sedangkan `parse()` menghasilkan `ParseFloatError`. Kalau fungsi memakai `?` pada keduanya, tipe errornya harus satu. Cara cepat: `Box<dyn Error>` yang menerima error apa pun.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use std::error::Error;
use std::fs;

fn rata_rata(path: &str) -> Result<f64, Box<dyn Error>> {
    let isi = fs::read_to_string(path)?;

    let mut jumlah = 0.0;
    let mut banyak = 0.0;
    for baris in isi.lines() {
        jumlah += baris.trim().parse::<f64>()?;
        banyak += 1.0;
    }

    if banyak == 0.0 {
        return Err("berkas kosong".into());
    }
    Ok(jumlah / banyak)
}

fn main() -> Result<(), Box<dyn Error>> {
    fs::write("nilai.txt", "80\\n90\\n100\\n")?;
    println!("rata-rata = {:.1}", rata_rata("nilai.txt")?);
    Ok(())
}`,
      output: `rata-rata = 90.0`,
    },
    {
      kind: 'p',
      text: '`Box<dyn Error>` praktis untuk program kecil. Di pustaka, lebih baik membuat enum error sendiri supaya pemanggil bisa mencocokkan jenisnya; crate `thiserror` menghilangkan boilerplate-nya.',
    },
    { kind: 'h', text: 'serde: mengubah struct menjadi JSON dan kembali' },
    {
      kind: 'p',
      text: '`serde` adalah kerangka serialisasi: satu derive, dan struct-mu bisa menjadi JSON, TOML, YAML, MessagePack, dan banyak lagi. Yang perlu ditambahkan hanya dependency dan atribut derive.',
    },
    {
      kind: 'code',
      lang: 'toml',
      title: 'Cargo.toml',
      code: `[package]
name = "buku-json"
version = "0.1.0"
edition = "2024"

[dependencies]
serde = { version = "1", features = ["derive"] }
serde_json = "1"`,
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
struct Buku {
    judul: String,
    tahun: u32,
    penulis: Vec<String>,
}

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let buku = Buku {
        judul: String::from("Pemrograman Rust"),
        tahun: 2024,
        penulis: vec![String::from("Ana"), String::from("Budi")],
    };

    let json = serde_json::to_string_pretty(&buku)?;
    println!("{json}");

    let kembali: Buku = serde_json::from_str(&json)?;
    println!("judul lagi = {}", kembali.judul);
    Ok(())
}`,
      output: `{
  "judul": "Pemrograman Rust",
  "tahun": 2024,
  "penulis": [
    "Ana",
    "Budi"
  ]
}
judul lagi = Pemrograman Rust`,
    },
    {
      kind: 'p',
      text: '`Serialize` untuk menulis (struct → teks), `Deserialize` untuk membaca (teks → struct). Kamu bisa memilih salah satu saja kalau hanya butuh satu arah.',
    },
    {
      kind: 'callout',
      tone: 'warn',
      title: 'Kalau salah: lupa derive Deserialize',
      text: 'Memanggil `serde_json::from_str` pada struct yang hanya menurunkan `Serialize` menghasilkan `error[E0277]: the trait bound Buku: Deserialize is not satisfied`. Tambahkan `Deserialize` ke daftar derive, dan pastikan setiap field-nya juga mendukung deserialisasi.',
    },
    { kind: 'h', text: 'Atribut serde yang sering dipakai' },
    {
      kind: 'table',
      head: ['Atribut', 'Efek'],
      rows: [
        ['`#[serde(rename = "nama_app")]`', 'Nama field di JSON berbeda dari nama di Rust'],
        ['`#[serde(default)]`', 'Pakai `Default` bila field tidak ada'],
        ['`#[serde(default = "fn")]`', 'Pakai fungsi tertentu bila field tidak ada'],
        ['`#[serde(skip_serializing_if = "Option::is_none")]`', 'Jangan tulis field yang `None`'],
        ['`#[serde(skip)]`', 'Jangan ikut diserialisasi sama sekali'],
        ['`#[serde(flatten)]`', 'Ratakan struct bersarang ke objek induk'],
        ['`#[serde(deny_unknown_fields)]`', 'Tolak field asing (cocok untuk konfigurasi)'],
      ],
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use serde::{Deserialize, Serialize};

fn port_bawaan() -> u16 {
    8080
}

#[derive(Debug, Serialize, Deserialize)]
struct Konfigurasi {
    #[serde(rename = "nama_app")]
    nama: String,
    #[serde(default = "port_bawaan")]
    port: u16,
    #[serde(skip_serializing_if = "Option::is_none")]
    catatan: Option<String>,
}

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let k: Konfigurasi = serde_json::from_str(r#"{"nama_app": "server"}"#)?;
    println!("{k:?}");
    println!("{}", serde_json::to_string(&k)?);
    Ok(())
}`,
      output: `Konfigurasi { nama: "server", port: 8080, catatan: None }
{"nama_app":"server","port":8080}`,
    },
    {
      kind: 'p',
      text: 'Untuk data yang bentuknya belum diketahui, pakai `serde_json::Value`. Untuk struct yang diketahui, selalu pilih struct: field yang salah tipe akan dilaporkan sebagai error yang menyebut posisi baris dan kolom.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'Menyimpan struct ke berkas JSON',
      code: `use serde::{Deserialize, Serialize};
use std::fs;

#[derive(Debug, Serialize, Deserialize)]
struct Catatan {
    judul: String,
    selesai: bool,
}

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let daftar = vec![
        Catatan { judul: "belajar serde".into(), selesai: true },
        Catatan { judul: "menulis CLI".into(), selesai: false },
    ];

    fs::write("catatan.json", serde_json::to_string_pretty(&daftar)?)?;

    let teks = fs::read_to_string("catatan.json")?;
    let lagi: Vec<Catatan> = serde_json::from_str(&teks)?;
    for c in &lagi {
        let tanda = if c.selesai { "selesai" } else { "belum" };
        println!("{tanda} - {}", c.judul);
    }
    Ok(())
}`,
      output: `selesai - belajar serde
belum - menulis CLI`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 1 — Jumlahkan isi berkas',
      prompt:
        'Tulis `fn total(path: &str) -> Result<i64, Box<dyn Error>>` yang membaca satu angka per baris dan mengembalikan jumlahnya. Di `main`, tulis berkas berisi 3, 4, dan 5 (satu per baris), cetak hasilnya, lalu tangani error dengan `if let Err(e)` sehingga program tidak panic.',
      lang: 'rust',
      solution: `use std::error::Error;
use std::fs;

fn total(path: &str) -> Result<i64, Box<dyn Error>> {
    let isi = fs::read_to_string(path)?;
    let mut jumlah = 0;
    for baris in isi.lines() {
        jumlah += baris.trim().parse::<i64>()?;
    }
    Ok(jumlah)
}

fn main() {
    if let Err(e) = fs::write("angka.txt", "3\\n4\\n5\\n") {
        eprintln!("gagal menulis: {e}");
        return;
    }
    match total("angka.txt") {
        Ok(n) => println!("total = {n}"),
        Err(e) => eprintln!("gagal: {e}"),
    }
}`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 2 — Konfigurasi dengan nilai bawaan',
      prompt:
        'Buat struct `Pengaturan { nama: String, port: u16 }` dengan `port` memakai `#[serde(default = "...")]` bernilai 3000. Baca JSON yang hanya berisi `nama`, cetak hasilnya, lalu serialisasi kembali dan tampilkan JSON-nya.',
      lang: 'rust',
      solution: `use serde::{Deserialize, Serialize};

fn port_bawaan() -> u16 {
    3000
}

#[derive(Debug, Serialize, Deserialize)]
struct Pengaturan {
    nama: String,
    #[serde(default = "port_bawaan")]
    port: u16,
}

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let p: Pengaturan = serde_json::from_str(r#"{"nama":"web"}"#)?;
    println!("{p:?}");
    println!("{}", serde_json::to_string(&p)?);
    Ok(())
}`,
    },
  ],
  quiz: [
    {
      q: 'Apa yang dikembalikan `fs::read_to_string`?',
      options: [
        '`Option<String>`, `None` bila berkasnya tidak ada',
        '`Result<String, io::Error>`',
        '`String`, kosong bila berkasnya tidak ada',
        '`Result<Vec<u8>, io::Error>`',
      ],
      answer: 1,
      explain:
        'Membaca berkas bisa gagal (tidak ada, izin ditolak, bukan UTF-8), jadi hasilnya `Result`.',
    },
    {
      q: 'Kenapa path sebaiknya disusun dengan `PathBuf`, bukan `format!`?',
      options: [
        'Karena `format!` menghasilkan `String`, dan `fs` menolak `String`',
        'Karena pemisah folder berbeda di tiap sistem operasi, dan `PathBuf` mengurusnya',
        'Karena `PathBuf` memeriksa bahwa berkasnya benar-benar ada',
        'Karena `PathBuf` otomatis membuat folder yang belum ada',
      ],
      answer: 1,
      explain:
        '`PathBuf` memakai pemisah yang benar untuk sistem berjalan dan menyediakan `join`, `set_extension`, serta bagian-bagian path.',
    },
    {
      q: 'Kenapa `args[1]` berbahaya?',
      options: [
        'Karena `args[1]` selalu berisi nama programnya sendiri',
        'Karena program panic bila argumennya tidak diberikan',
        'Karena argumen baru tersedia setelah `main` selesai',
        'Karena argumen berisi spasi akan terpotong',
      ],
      answer: 1,
      explain:
        'Bila pengguna tidak memberi argumen, panjang `args` hanya 1 dan pengindeksan panic. Pakai `get(1)` yang memberi `Option`.',
    },
    {
      q: 'Apa fungsi `?` pada sebuah `Result`?',
      options: [
        'Mengubah `Err` menjadi `None` supaya bisa diabaikan',
        'Mengembalikan `Err` lebih awal ke pemanggil',
        'Mencetak error lalu melanjutkan ke baris berikutnya',
        'Mengulang operasi yang gagal sampai berhasil',
      ],
      answer: 1,
      explain:
        '`?` memakai `From` untuk mengonversi error lalu langsung `return Err(...)`. Karena itu tipe error fungsi harus bisa menampungnya.',
    },
    {
      q: 'Trait apa yang perlu diturunkan agar struct bisa dibaca dari JSON?',
      options: [
        '`Serialize`',
        '`Deserialize`',
        '`FromStr`',
        '`Default`',
      ],
      answer: 1,
      explain:
        '`Deserialize` mengubah teks menjadi struct. Untuk menulis ke JSON, turunkan `Serialize`. Keduanya dari crate `serde`.',
    },
    {
      q: 'Apa efek `#[serde(default = "port_bawaan")]`?',
      options: [
        'Menimpa nilai dari JSON dengan hasil fungsi itu',
        'Memanggil fungsi itu bila field-nya tidak ada di JSON',
        'Menghapus field dari JSON kalau nilainya sama dengan bawaan',
        'Menolak JSON yang nilai portnya berbeda dari bawaan',
      ],
      answer: 1,
      explain:
        'Nilai bawaan dipakai saat deserialisasi menemukan field yang hilang, bukan untuk menimpa nilai yang ada.',
    },
  ],
}
