import type { Chapter } from './types'

export const ch12: Chapter = {
  number: 12,
  slug: 'async',
  title: 'Async, Tokio, dan Ekosistem',
  subtitle: 'I/O bersamaan tanpa thread per koneksi, plus crate yang wajib kamu kenal.',
  summary: 'async/await, runtime tokio, join! dan spawn, spawn_blocking, serta ekosistem serde/reqwest.',
  minutes: 30,
  level: 'Veteran',
  goals: [
    'Menjelaskan perbedaan `async fn` dan fungsi biasa serta peran runtime.',
    'Menjalankan beberapa future secara bersamaan dengan `join!`.',
    'Membedakan `tokio::spawn` dari `join!` dan tahu batasannya.',
    'Mengenali crate ekosistem untuk HTTP, serialisasi, CLI, dan logging.',
  ],
  blocks: [
    {
      kind: 'p',
      text: 'Kode async sangat berguna untuk I/O: menunggu jaringan atau disk tidak perlu satu thread per koneksi. Fungsi `async` mengembalikan `Future` — nilai yang belum selesai, dan baru berjalan ketika di-`.await` di dalam sebuah runtime.',
    },
    {
      kind: 'code',
      lang: 'toml',
      title: 'Cargo.toml',
      code: `[dependencies]
tokio = { version = "1", features = ["full"] }`,
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use std::time::Duration;

async fn sapa(nama: &str) -> String {
    // simulasi kerja I/O
    tokio::time::sleep(Duration::from_millis(100)).await;
    format!("Halo, {nama}!")
}

#[tokio::main]
async fn main() {
    let pesan = sapa("Rust").await;
    println!("{pesan}");
}`,
      output: `Halo, Rust!`,
    },
    {
      kind: 'callout',
      tone: 'info',
      title: 'Kenapa perlu runtime?',
      text: '`async fn` hanya menghasilkan state machine, bukan menjalankannya. Runtime (tokio, async-std, smol) yang melakukan polling dan mengatur timer, I/O, serta penjadwalan task.',
    },
    {
      kind: 'p',
      text: '`#[tokio::main]` adalah macro yang membungkus `main` sinkron di sekitar runtime multi-thread. Tanpa macro itu, kode async tidak akan pernah dieksekusi.',
    },
    { kind: 'h', text: 'Sekuensial vs bersamaan' },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use std::time::{Duration, Instant};

async fn lambat(nama: &str, ms: u64) -> String {
    tokio::time::sleep(Duration::from_millis(ms)).await;
    format!("{nama} selesai")
}

#[tokio::main]
async fn main() {
    let mulai = Instant::now();

    // sekuensial: total ~300ms
    let a = lambat("A", 100).await;
    let b = lambat("B", 200).await;
    println!("sekuensial: {a}, {b} dalam {:?}", mulai.elapsed());

    let mulai = Instant::now();

    // bersamaan: total ~200ms
    let (c, d) = tokio::join!(lambat("C", 100), lambat("D", 200));
    println!("join!: {c}, {d} dalam {:?}", mulai.elapsed());
}`,
      output: `sekuensial: A selesai, B selesai dalam 302.1ms
join!: C selesai, D selesai dalam 201.3ms`,
    },
    {
      kind: 'p',
      text: '`tokio::spawn` membuat task independen yang berjalan di latar belakang, seperti thread. Bedanya, task ini dijadwalkan oleh runtime dan tidak boleh meminjam data lokal (`\'static`).',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use std::time::Duration;

#[tokio::main]
async fn main() {
    let tugas = tokio::spawn(async {
        tokio::time::sleep(Duration::from_millis(50)).await;
        21 * 2
    });

    println!("pekerjaan lain berjalan...");
    let hasil = tugas.await.expect("task gagal");
    println!("hasil task = {hasil}");
}`,
      output: `pekerjaan lain berjalan...
hasil task = 42`,
    },
    {
      kind: 'callout',
      tone: 'warn',
      title: 'Jangan memblokir runtime',
      text: '`std::thread::sleep`, `std::fs`, atau loop CPU berat di dalam `async fn` akan membekukan seluruh thread runtime. Gunakan `tokio::time::sleep`, `tokio::fs`, atau bungkus pekerjaan berat dengan `tokio::task::spawn_blocking`.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let hasil = tokio::task::spawn_blocking(|| {
        // pekerjaan CPU berat / API blocking
        (1..=1_000_000u64).sum::<u64>()
    })
    .await?;

    println!("jumlah = {hasil}");
    Ok(())
}`,
      output: `jumlah = 500000500000`,
    },
    { kind: 'h', text: 'HTTP dan JSON' },
    {
      kind: 'code',
      lang: 'toml',
      title: 'Cargo.toml',
      code: `[dependencies]
tokio = { version = "1", features = ["macros", "rt-multi-thread"] }
reqwest = { version = "0.12", features = ["json"] }
serde = { version = "1", features = ["derive"] }
serde_json = "1"`,
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use serde::Deserialize;

#[derive(Debug, Deserialize)]
struct Repo {
    name: String,
    stargazers_count: u32,
    language: Option<String>,
}

#[tokio::main]
async fn main() -> Result<(), reqwest::Error> {
    let url = "https://api.github.com/repos/rust-lang/rust";

    let klien = reqwest::Client::builder()
        .user_agent("belajar-rust/1.0")
        .build()?;

    let repo: Repo = klien.get(url).send().await?.json().await?;

    println!("{} — {} bintang, bahasa: {:?}", repo.name, repo.stargazers_count, repo.language);
    Ok(())
}`,
      output: `rust — 101234 bintang, bahasa: Some("Rust")`,
    },
    {
      kind: 'p',
      text: '`#[derive(Deserialize)]` memberi tahu `serde` cara memetakan JSON ke struct. Nama field harus sama dengan kunci JSON; bila berbeda, pakai `#[serde(rename = "stargazers_count")]`.',
    },
    { kind: 'h', text: 'Ekosistem yang wajib dikenal' },
    {
      kind: 'table',
      head: ['Crate', 'Kegunaan'],
      rows: [
        ['`serde` + `serde_json`', 'Serialisasi/deserialisasi JSON, TOML, YAML'],
        ['`tokio`', 'Runtime async untuk jaringan, timer, file'],
        ['`reqwest`', 'Klien HTTP async (blocking juga tersedia)'],
        ['`axum` / `actix-web`', 'Web framework di atas tokio'],
        ['`clap`', 'Parser argumen CLI dengan `--help` otomatis'],
        ['`tracing`', 'Logging terstruktur dengan span'],
        ['`anyhow` / `thiserror`', 'Error handling aplikasi / library'],
        ['`sqlx` / `diesel`', 'Akses database (async / sinkron)'],
      ],
    },
    {
      kind: 'p',
      text: 'Untuk memilih crate, lihat jumlah unduhan, tanggal rilis terakhir, dan apakah dokumentasinya memakai `docs.rs`. Ekosistem Rust bergerak cepat; periksa versi terbaru di `crates.io` sebelum menulis `Cargo.toml`.',
    },
    { kind: 'h', text: 'Async vs thread' },
    {
      kind: 'table',
      head: ['Aspek', 'Thread OS', 'Async task'],
      rows: [
        ['Biaya per unit', '~1–2 MB stack', 'Beberapa ratus byte'],
        ['Cocok untuk', 'CPU paralel, komputasi berat', 'I/O menunggu (jaringan, disk)'],
        ['Preemption', 'Dijadwalkan OS', 'Kooperatif, harus `.await`'],
        ['Blokir', 'Aman', 'Membekukan runtime'],
      ],
    },
    {
      kind: 'exercise',
      title: 'Latihan 1 — Tiga permintaan bersamaan',
      prompt:
        'Buat tiga fungsi async `ambil(nama: &str, ms: u64) -> String` yang menunggu `ms` lalu mengembalikan "nama selesai". Panggil ketiganya dengan `tokio::join!` sehingga total waktu hanya sepanjang permintaan terlama (300ms), lalu cetak hasil dan durasinya.',
      lang: 'rust',
      solution: `use std::time::{Duration, Instant};

async fn ambil(nama: &str, ms: u64) -> String {
    tokio::time::sleep(Duration::from_millis(ms)).await;
    format!("{nama} selesai")
}

#[tokio::main]
async fn main() {
    let mulai = Instant::now();

    let (a, b, c) = tokio::join!(
        ambil("alpha", 100),
        ambil("beta", 300),
        ambil("gamma", 200),
    );

    println!("{a}, {b}, {c}");
    println!("total {:?}", mulai.elapsed());
}`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 2 — Dua future bersamaan',
      prompt:
        'Dengan tokio, tulis `async fn lambat(nama: &str, ms: u64) -> String` yang menunggu `ms` milidetik lalu mengembalikan nama. Jalankan dua pemanggilan bersamaan dengan `tokio::join!` dan bandingkan waktunya dengan menjalankannya berurutan.',
      lang: 'rust',
      solution: `use tokio::time::{sleep, Duration};

async fn lambat(nama: &str, ms: u64) -> String {
    sleep(Duration::from_millis(ms)).await;
    nama.to_string()
}

#[tokio::main]
async fn main() {
    let mulai = std::time::Instant::now();
    let (a, b) = tokio::join!(lambat("satu", 200), lambat("dua", 200));
    println!("{a} + {b} dalam {:?}", mulai.elapsed()); // sekitar 200ms, bukan 400ms
}`,
    },
  ],
  quiz: [
    {
      q: 'Apa yang dihasilkan `async fn` saat dipanggil?',
      options: [
        'Hasil akhirnya, setelah thread menunggu sampai selesai',
        'Sebuah `Future` yang belum berjalan',
        'Sebuah `JoinHandle` untuk thread yang baru dibuat',
        'Sebuah `Future` yang sudah mulai berjalan di latar belakang',
      ],
      answer: 1,
      explain:
        'Fungsi async mengembalikan future yang merepresentasikan komputasi tertunda. Tanpa `.await` atau executor, body-nya tidak dieksekusi.',
    },
    {
      q: 'Kenapa `std::thread::sleep` berbahaya di dalam `async fn`?',
      options: [
        'Karena `sleep` dari std membatalkan future yang sedang menunggu',
        'Karena thread runtime ikut berhenti dan task lain tertahan',
        'Karena waktunya dihitung dua kali oleh runtime',
        'Karena compiler menolak fungsi blocking di dalam `async fn`',
      ],
      answer: 1,
      explain:
        'Async bersifat kooperatif. Memblokir thread berarti executor tidak bisa menjalankan task lain di thread itu. Gunakan `tokio::time::sleep`.',
    },
    {
      q: 'Apa beda `tokio::join!` dan `tokio::spawn`?',
      options: [
        '`join!` menjalankan future satu per satu; `spawn` menjalankannya bersamaan',
        '`join!` menunggu semuanya di task yang sama; `spawn` membuat task terpisah',
        '`join!` untuk future dengan tipe sama; `spawn` untuk tipe yang berbeda',
        '`join!` membuat thread OS baru; `spawn` memakai thread yang sudah ada',
      ],
      answer: 1,
      explain:
        '`join!` menjalankan beberapa future bersamaan dan menunggu semuanya. `spawn` membuat task terpisah yang dijadwalkan runtime dan harus `\'static + Send`.',
    },
    {
      q: 'Crate mana yang paling tepat untuk memetakan JSON ke struct?',
      options: [
        '`clap` + `anyhow`',
        '`serde` + `serde_json`',
        '`tracing` + `tokio`',
        '`regex` + `chrono`',
      ],
      answer: 1,
      explain:
        '`serde` menyediakan trait Serialize/Deserialize (biasanya lewat derive), sedangkan `serde_json` mengurus format JSON-nya.',
    },
    {
      q: 'Apa fungsi `.await` pada future?',
      options: [
        'Menunggu future sampai siap, sambil membiarkan thread mengerjakan task lain',
        'Memblokir thread sampai future selesai, lalu mengambil hasilnya',
        'Memindahkan future ke thread lain supaya tidak menghambat',
        'Memulai future di latar belakang dan langsung melanjutkan',
      ],
      answer: 0,
      explain:
        '`.await` bukan blocking: executor bisa menjalankan task lain sementara future belum siap.',
    },
    {
      q: 'Kenapa `async fn` perlu executor seperti tokio?',
      options: [
        'Karena future baru bergerak kalau ada yang menjalankannya',
        'Karena tanpa executor kode `async` ditolak saat kompilasi',
        'Karena setiap future membutuhkan thread OS miliknya sendiri',
        'Karena executor mengubah kode `async` menjadi kode sinkron',
      ],
      answer: 0,
      explain:
        'Future adalah state machine pasif; executor-lah yang memilih dan memanggil `poll` sampai selesai.',
    },
  ],
}
