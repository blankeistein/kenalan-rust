import type { Chapter } from './types'

export const chWebHttp: Chapter = {
  number: 17,
  slug: 'web-http',
  title: 'Layanan HTTP: axum, State, dan Galat',
  subtitle: 'Dari server satu rute sampai layanan dengan state bersama, galat JSON, klien reqwest, dan shutdown rapi.',
  summary:
    'Router axum, handler async, extractor Path/Query/Json, state dengan Arc<Mutex<_>>, tipe galat IntoResponse, klien reqwest, dan graceful shutdown.',
  minutes: 48,
  level: 'Veteran',
  goals: [
    'Menjalankan server `axum` dengan router, handler async, dan rute berparameter.',
    'Mengambil data dari path, query string, dan badan JSON memakai extractor.',
    'Membagi state antar-handler dengan `Arc<Mutex<_>>` dan aman dipakai lintas thread.',
    'Mengubah enum galat menjadi respons HTTP lewat `IntoResponse`, lalu memanggil layanan lain dengan `reqwest`.',
  ],
  blocks: [
    {
      kind: 'p',
      text: 'Resepsionis hotel menerima semua tamu di satu meja, lalu meneruskan masing-masing ke bagian yang tepat: check-in ke front office, keluhan ke housekeeping, tagihan ke kasir. Layanan HTTP bekerja sama: satu port, satu daftar rute, dan setiap permintaan diteruskan ke **handler** yang menanganinya. axum adalah meja resepsionis itu — dibangun di atas `tower` dan `hyper`, tetapi kamu hanya perlu menyentuh router dan handler.',
    },
    {
      kind: 'table',
      head: ['Istilah', 'Artinya di axum'],
      rows: [
        ['`Router`', 'daftar rute: pasangan method + path dengan handler'],
        ['handler', 'fungsi `async` yang mengembalikan apa pun yang `IntoResponse`'],
        ['extractor', 'argumen handler: `Path`, `Query`, `Json`, `State`'],
        ['`State<T>`', 'data bersama; `T` harus `Clone + Send + Sync`'],
        ['`IntoResponse`', 'kontrak "bisa menjadi respons HTTP"'],
        ['`StatusCode`', '200, 201, 404, 422, …'],
      ],
    },
    {
      kind: 'code',
      lang: 'toml',
      title: 'Cargo.toml',
      code: `[package]
name = "layanan"
version = "0.1.0"
edition = "2024"

[dependencies]
axum = "0.8"
tokio = { version = "1", features = ["full"] }
serde = { version = "1", features = ["derive"] }
serde_json = "1"
reqwest = { version = "0.12", features = ["json"] }
tower-http = { version = "0.6", features = ["trace"] }`,
    },
    { kind: 'h', text: 'Server pertama' },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use axum::{routing::get, Router};

#[tokio::main]
async fn main() {
    let app = Router::new()
        .route("/", get(|| async { "Halo dari axum" }))
        .route("/sehat", get(|| async { "ok" }));

    let alamat = "127.0.0.1:3000";
    let listener = tokio::net::TcpListener::bind(alamat).await.unwrap();
    println!("mendengar di http://{alamat}");
    axum::serve(listener, app).await.unwrap();
}`,
      output: `mendengar di http://127.0.0.1:3000`,
    },
    {
      kind: 'code',
      lang: 'bash',
      title: 'Terminal',
      code: `curl -s localhost:3000/
curl -s localhost:3000/sehat
curl -si localhost:3000/tidak-ada | head -1`,
      output: `Halo dari axum
ok
HTTP/1.1 404 Not Found`,
    },
    {
      kind: 'p',
      text: 'Rute yang tidak terdaftar otomatis menjadi 404. Perhatikan urutan: `Router` bersifat builder dan mengembalikan `Self`, jadi rantai `.route()` bisa dipanjangkan sebanyak yang kamu mau.',
    },
    { kind: 'h', text: 'Extractor: path, query, dan JSON' },
    {
      kind: 'p',
      text: 'Extractor adalah tipe argumen handler. axum memilih extractor berdasarkan tipe, dan urutannya penting: extractor yang memakan badan permintaan (`Json`, `String`, `Bytes`) harus paling akhir.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use axum::{
    extract::{Path, Query},
    routing::get,
    Router,
};
use serde::Deserialize;

#[derive(Deserialize)]
struct Filter {
    q: Option<String>,
    limit: Option<u32>,
}

async fn bab(Path(slug): Path<String>) -> String {
    format!("bab: {slug}")
}

async fn cari(Query(f): Query<Filter>) -> String {
    let q = f.q.unwrap_or_else(|| "*".to_string());
    let limit = f.limit.unwrap_or(10).min(50);
    format!("cari={q} limit={limit}")
}

#[tokio::main]
async fn main() {
    let app = Router::new()
        .route("/bab/{slug}", get(bab))
        .route("/cari", get(cari));

    let listener = tokio::net::TcpListener::bind("127.0.0.1:3000").await.unwrap();
    axum::serve(listener, app).await.unwrap();
}`,
      output: `$ curl -s localhost:3000/bab/ownership
bab: ownership
$ curl -s 'localhost:3000/cari?q=borrow&limit=3'
cari=borrow limit=3
$ curl -s localhost:3000/cari
cari=* limit=10`,
    },
    {
      kind: 'callout',
      tone: 'warn',
      title: 'Sintaks path berubah di axum 0.8',
      text: 'axum 0.7 memakai `:slug`, axum 0.8 memakai `{slug}`. Rute `:slug` di 0.8 akan ditolak dengan pesan yang meminta kurung kurawal. Periksa versi di `Cargo.lock` sebelum menyalin contoh dari blog lama.',
    },
    {
      kind: 'p',
      text: 'Untuk mengirim JSON, kembalikan `Json<T>` dan pastikan `T: Serialize`. Mendapatkan JSON juga memakai `Json<T>` dengan `T: Deserialize`.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use axum::{extract::Json, http::StatusCode, routing::post, Router};
use serde::{Deserialize, Serialize};

#[derive(Deserialize)]
struct Masuk {
    nama: String,
    usia: u8,
}

#[derive(Serialize)]
struct Keluar {
    pesan: String,
    dewasa: bool,
}

async fn daftar(Json(m): Json<Masuk>) -> (StatusCode, Json<Keluar>) {
    let dewasa = m.usia >= 18;
    let pesan = format!("Halo, {}", m.nama.trim());
    (StatusCode::CREATED, Json(Keluar { pesan, dewasa }))
}

#[tokio::main]
async fn main() {
    let app = Router::new().route("/daftar", post(daftar));
    let listener = tokio::net::TcpListener::bind("127.0.0.1:3000").await.unwrap();
    axum::serve(listener, app).await.unwrap();
}`,
      output: `$ curl -s -X POST localhost:3000/daftar \\
    -H 'content-type: application/json' \\
    -d '{"nama":"Ani","usia":21}'
{"pesan":"Halo, Ani","dewasa":true}`,
    },
    {
      kind: 'p',
      text: 'Tuple `(StatusCode, Json<T>)` sudah mengimplementasikan `IntoResponse`. Begitu juga `Result<T, E>` bila `T` dan `E` keduanya bisa menjadi respons — inilah yang membuat penanganan galat terasa wajar.',
    },
    { kind: 'h', text: 'State bersama antar-handler' },
    {
      kind: 'p',
      text: 'Handler tidak menyimpan data di `self`; mereka fungsi bebas yang bisa berjalan di thread mana pun. Data bersama karena itu harus `Clone` dan aman lintas thread. `Arc<Mutex<_>>` adalah pilihan pertama untuk data sederhana yang jarang ditulis.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use axum::{
    extract::State,
    routing::{get, post},
    Json, Router,
};
use serde::{Deserialize, Serialize};
use std::sync::{Arc, Mutex};

#[derive(Clone, Debug, Serialize, Deserialize)]
struct Catatan {
    id: u32,
    isi: String,
}

#[derive(Clone)]
struct App {
    data: Arc<Mutex<Vec<Catatan>>>,
    berikut: Arc<Mutex<u32>>,
}

async fn semua(State(app): State<App>) -> Json<Vec<Catatan>> {
    let data = app.data.lock().unwrap();
    Json(data.clone())
}

async fn tambah(State(app): State<App>, Json(isi): Json<String>) -> Json<Catatan> {
    let catatan = {
        let mut berikut = app.berikut.lock().unwrap();
        *berikut += 1;
        Catatan {
            id: *berikut,
            isi,
        }
    };
    app.data.lock().unwrap().push(catatan.clone());
    Json(catatan)
}

#[tokio::main]
async fn main() {
    let app = App {
        data: Arc::new(Mutex::new(Vec::new())),
        berikut: Arc::new(Mutex::new(0)),
    };

    let router = Router::new()
        .route("/catatan", get(semua).post(tambah))
        .with_state(app);

    let listener = tokio::net::TcpListener::bind("127.0.0.1:3000").await.unwrap();
    axum::serve(listener, router).await.unwrap();
}`,
      output: `$ curl -s -X POST localhost:3000/catatan \\
    -H 'content-type: application/json' -d '"beli kopi"'
{"id":1,"isi":"beli kopi"}
$ curl -s localhost:3000/catatan
[{"id":1,"isi":"beli kopi"}]`,
    },
    {
      kind: 'callout',
      tone: 'warn',
      title: 'Jangan menahan guard lintas await',
      text: '`std::sync::MutexGuard` bukan `Send`, jadi menahannya saat ada `.await` membuat future tidak `Send` dan handler gagal dikompilasi dengan pesan tentang `Send`. Bungkus bagian kritis dalam blok `{ }` seperti di atas, atau pakai `tokio::sync::Mutex` bila lock memang harus bertahan selama operasi async.',
    },
    {
      kind: 'p',
      text: '`post(tambah)` pada contoh di atas membuat rute terpisah untuk method yang sama; `get(semua).post(tambah)` menggabungkan keduanya pada satu path. Keduanya sah — yang kedua lebih ringkas.',
    },
    { kind: 'h', text: 'Galat sebagai respons: IntoResponse' },
    {
      kind: 'p',
      text: 'Jangan memakai `unwrap` di handler: satu kesalahan data tidak boleh menjatuhkan seluruh proses. Buat enum galat, implementasikan `IntoResponse`, lalu kembalikan `Result` dari handler.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use axum::{
    extract::Path,
    http::StatusCode,
    response::{IntoResponse, Response},
    routing::get,
    Json, Router,
};
use serde_json::json;

enum Galat {
    TidakDitemukan(String),
    Internal,
}

impl IntoResponse for Galat {
    fn into_response(self) -> Response {
        let (status, pesan) = match self {
            Galat::TidakDitemukan(slug) => (StatusCode::NOT_FOUND, format!("tidak ada: {slug}")),
            Galat::Internal => (StatusCode::INTERNAL_SERVER_ERROR, "galat internal".to_string()),
        };
        (status, Json(json!({ "error": pesan }))).into_response()
    }
}

async fn bab(Path(slug): Path<String>) -> Result<Json<serde_json::Value>, Galat> {
    match slug.as_str() {
        "ownership" => Ok(Json(json!({ "judul": "Ownership" }))),
        "kosong" => Err(Galat::Internal),
        _ => Err(Galat::TidakDitemukan(slug)),
    }
}

#[tokio::main]
async fn main() {
    let app = Router::new().route("/bab/{slug}", get(bab));
    let listener = tokio::net::TcpListener::bind("127.0.0.1:3000").await.unwrap();
    axum::serve(listener, app).await.unwrap();
}`,
      output: `$ curl -s localhost:3000/bab/ownership
{"judul":"Ownership"}
$ curl -si localhost:3000/bab/lain | head -1
HTTP/1.1 404 Not Found
$ curl -s localhost:3000/bab/lain
{"error":"tidak ada: lain"}`,
    },
    {
      kind: 'table',
      head: ['Situasi', 'Status tepat', 'Body'],
      rows: [
        ['Data tidak ada', '404 Not Found', '`{"error": "..."}`'],
        ['JSON tidak valid', '400 / 422', 'pesan dari axum'],
        ['Validasi gagal', '422 Unprocessable Entity', 'daftar field yang salah'],
        ['Gagal menghubungi layanan lain', '502 Bad Gateway', 'pesan umum, log detail'],
        ['Bug tak terduga', '500', 'pesan umum tanpa detail internal'],
      ],
    },
    {
      kind: 'p',
      text: 'Jangan pernah mengirim pesan galat internal (path berkas, query SQL, tumpukan panic) ke klien. Logue di server, kembalikan kalimat umum.',
    },
    { kind: 'h', text: 'Memanggil layanan lain dengan reqwest' },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use serde::Deserialize;

#[derive(Deserialize, Debug)]
struct Sisipan {
    slideshow: Slideshow,
}

#[derive(Deserialize, Debug)]
struct Slideshow {
    title: String,
    author: String,
}

#[tokio::main]
async fn main() -> Result<(), reqwest::Error> {
    let paket: Sisipan = reqwest::get("https://httpbin.org/json")
        .await?
        .json()
        .await?;

    println!("{} oleh {}", paket.slideshow.title, paket.slideshow.author);
    Ok(())
}`,
      output: `Sample Slide Show oleh Yours Truly`,
    },
    {
      kind: 'p',
      text: 'Untuk klien yang dipakai berulang, buat satu `Client` di state: ia memakai connection pool, jadi membuat `Client` baru setiap permintaan membuang keep-alive. `Client` juga tempat menaruh timeout dan header default.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use std::time::Duration;

#[tokio::main]
async fn main() -> Result<(), reqwest::Error> {
    let klien = reqwest::Client::builder()
        .timeout(Duration::from_secs(5))
        .user_agent("layanan-belajar/0.1")
        .build()?;

    let resp = klien.get("https://httpbin.org/status/404").send().await?;
    println!("status = {}", resp.status());
    println!("berhasil = {}", resp.status().is_success());
    Ok(())
}`,
      output: `status = 404 Not Found
berhasil = false`,
    },
    { kind: 'h', text: 'Shutdown rapi' },
    {
      kind: 'p',
      text: 'Saat container dihentikan, koneksi yang sedang diproses sebaiknya diselesaikan dulu. `with_graceful_shutdown` menerima future yang selesai saat sinyal datang.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use axum::{routing::get, Router};

async fn matikan() {
    let _ = tokio::signal::ctrl_c().await;
    println!("sinyal diterima, menutup server");
}

#[tokio::main]
async fn main() {
    let app = Router::new().route("/", get(|| async { "hidup" }));
    let listener = tokio::net::TcpListener::bind("127.0.0.1:3000").await.unwrap();

    axum::serve(listener, app)
        .with_graceful_shutdown(matikan())
        .await
        .unwrap();
}`,
      output: `^C
sinyal diterima, menutup server`,
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Produksi butuh dua sinyal',
      text: 'Kontainer biasanya mengirim `SIGTERM`, bukan `SIGINT`. Tambahkan `tokio::signal::unix::signal(SignalKind::terminate())` dan tunggu salah satunya, kalau tidak `docker stop` tetap mematikan proses setelah masa tenggang.',
    },
    {
      kind: 'exercise',
      title: 'Latihan 1 — Rute kesehatan dan fallback',
      prompt:
        'Buat layanan dengan tiga rute: `/` mengembalikan teks, `/sehat` mengembalikan `{"status":"ok"}`, dan `/bab/{slug}` mengembalikan slug-nya. Pasang fallback untuk path lain yang mengembalikan 404 dengan badan JSON `{"error":"rute tidak dikenal"}`.',
      lang: 'rust',
      solution: `use axum::{
    extract::Path,
    http::StatusCode,
    routing::get,
    Json, Router,
};
use serde_json::json;

async fn bab(Path(slug): Path<String>) -> Json<serde_json::Value> {
    Json(json!({ "slug": slug }))
}

async fn tidak_dikenal() -> (StatusCode, Json<serde_json::Value>) {
    (StatusCode::NOT_FOUND, Json(json!({ "error": "rute tidak dikenal" })))
}

#[tokio::main]
async fn main() {
    let app = Router::new()
        .route("/", get(|| async { "Halo" }))
        .route("/sehat", get(|| async { Json(json!({ "status": "ok" })) }))
        .route("/bab/{slug}", get(bab))
        .fallback(tidak_dikenal);

    let listener = tokio::net::TcpListener::bind("127.0.0.1:3000").await.unwrap();
    axum::serve(listener, app).await.unwrap();
}`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 2 — Hapus catatan dengan 204 dan 404',
      prompt:
        'Lanjutkan layanan catatan dari materi. Tambahkan handler `hapus` untuk `DELETE /catatan/{id}` yang mengembalikan `204 No Content` bila id ditemukan dan `404` dengan JSON galat bila tidak. Pakai satu `Arc<Mutex<Vec<Catatan>>>` dan jangan menahan guard saat `await`.',
      lang: 'rust',
      solution: `use axum::{
    extract::{Path, State},
    http::StatusCode,
    response::{IntoResponse, Response},
    routing::{delete, get},
    Json, Router,
};
use serde::Serialize;
use std::sync::{Arc, Mutex};

#[derive(Clone, Serialize)]
struct Catatan {
    id: u32,
    isi: String,
}

type Data = Arc<Mutex<Vec<Catatan>>>;

async fn hapus(State(data): State<Data>, Path(id): Path<u32>) -> Response {
    let mut daftar = data.lock().unwrap();
    let sebelum = daftar.len();
    daftar.retain(|c| c.id != id);
    if daftar.len() == sebelum {
        (StatusCode::NOT_FOUND, Json(serde_json::json!({ "error": "id tidak ada" }))).into_response()
    } else {
        StatusCode::NO_CONTENT.into_response()
    }
}

#[tokio::main]
async fn main() {
    let data: Data = Arc::new(Mutex::new(vec![Catatan { id: 1, isi: "beli kopi".into() }]));
    let app = Router::new()
        .route("/catatan/{id}", delete(hapus))
        .with_state(data);

    let listener = tokio::net::TcpListener::bind("127.0.0.1:3000").await.unwrap();
    axum::serve(listener, app).await.unwrap();
}`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 3 — Galat validasi 422',
      prompt:
        'Buat endpoint `POST /daftar` yang menerima `{ "nama": String, "usia": u8 }`. Tolak nama kosong dan usia di bawah 13 dengan `422` dan badan `{"error":"<alasan>"}`. Bila valid, kembalikan `201` berisi id acak dan nama yang sudah di-trim. Gunakan enum galat dengan `IntoResponse`.',
      lang: 'rust',
      solution: `use axum::{
    extract::Json,
    http::StatusCode,
    response::{IntoResponse, Response},
    routing::post,
    Router,
};
use serde::{Deserialize, Serialize};
use serde_json::json;

#[derive(Deserialize)]
struct Masuk {
    nama: String,
    usia: u8,
}

#[derive(Serialize)]
struct Keluar {
    id: u32,
    nama: String,
}

enum Galat {
    Validasi(String),
}

impl IntoResponse for Galat {
    fn into_response(self) -> Response {
        match self {
            Galat::Validasi(alasan) => (
                StatusCode::UNPROCESSABLE_ENTITY,
                Json(json!({ "error": alasan })),
            )
                .into_response(),
        }
    }
}

async fn daftar(Json(m): Json<Masuk>) -> Result<(StatusCode, Json<Keluar>), Galat> {
    let nama = m.nama.trim().to_string();
    if nama.is_empty() {
        return Err(Galat::Validasi("nama tidak boleh kosong".into()));
    }
    if m.usia < 13 {
        return Err(Galat::Validasi("usia minimal 13".into()));
    }
    Ok((StatusCode::CREATED, Json(Keluar { id: 7, nama })))
}

#[tokio::main]
async fn main() {
    let app = Router::new().route("/daftar", post(daftar));
    let listener = tokio::net::TcpListener::bind("127.0.0.1:3000").await.unwrap();
    axum::serve(listener, app).await.unwrap();
}`,
    },
  ],
  quiz: [
    {
      q: 'Apa syarat yang harus dipenuhi tipe state agar bisa dipakai `with_state`?',
      options: [
        '`Clone + Send + Sync + \'static`',
        '`Copy + Default`',
        '`Serialize + Deserialize + \'static`',
        '`Debug + Send`, tanpa perlu `Clone`',
      ],
      answer: 0,
      explain:
        'State disalin ke setiap handler (karena itu `Clone`) dan dipakai lintas thread (`Send + Sync`), serta hidup selama router (`\'static`).',
    },
    {
      q: 'Kenapa `Arc<Mutex<T>>` sering dipakai untuk state sederhana?',
      options: [
        'Agar handler berbagi data dan mengubahnya bergantian',
        'Agar setiap handler mendapat salinan data sendiri',
        'Agar data tetap ada setelah server dimulai ulang',
        'Agar beberapa handler bisa menulis pada saat yang sama',
      ],
      answer: 0,
      explain:
        '`Arc` memberi kepemilikan bersama, `Mutex` menjamin hanya satu penulis pada satu waktu sehingga tidak ada data race.',
    },
    {
      q: 'Di mana extractor pemakan body seperti `Json<T>` harus diletakkan?',
      options: [
        'Paling akhir pada daftar argumen',
        'Paling awal, sebelum `State` dan `Path`',
        'Di mana saja, karena axum mengurutkannya sendiri',
        'Tepat setelah extractor `State`',
      ],
      answer: 0,
      explain:
        'Badan permintaan hanya bisa dibaca sekali, jadi extractor yang memakannya harus menjadi yang terakhir di daftar argumen handler.',
    },
    {
      q: 'Rute berparameter ditulis bagaimana di axum 0.8?',
      options: [
        '`/bab/{slug}`',
        '`/bab/:slug`',
        '`/bab/<slug>`',
        '`/bab/{slug:str}`',
      ],
      answer: 0,
      explain:
        'axum 0.8 memakai kurung kurawal. Sintaks titik dua adalah gaya axum 0.7 yang kini ditolak.',
    },
    {
      q: 'Apa arti mengembalikan `Result<Json<T>, E>` dari handler?',
      options: [
        '`Ok` menjadi respons sukses; `Err` diubah lewat `IntoResponse` milik `E`',
        'Axum selalu mengirim 500 kalau handler mengembalikan `Err`',
        '`E` diabaikan, dan klien menerima 200 dengan body kosong',
        'Handler dijalankan ulang sampai hasilnya `Ok`',
      ],
      answer: 0,
      explain:
        '`Result` mengimplementasikan `IntoResponse` bila kedua sisi bisa menjadi respons, jadi galat cukup dikembalikan tanpa `match` di handler.',
    },
    {
      q: 'Kenapa `std::sync::MutexGuard` tidak boleh ditahan saat `.await`?',
      options: [
        'Karena guard-nya tidak `Send`, jadi future handler ikut tidak `Send`',
        'Karena `.await` otomatis membuka kunci dan membuat datanya rusak',
        'Karena `Mutex` dari std tidak bisa dibuat di dalam runtime tokio',
        'Karena guard harus dikembalikan ke state sebelum handler selesai',
      ],
      answer: 0,
      explain:
        'axum menuntut future handler `Send`. Guard `std::sync::Mutex` bukan `Send`; pakai blok sempit atau `tokio::sync::Mutex` untuk lock lintas `await`.',
    },
    {
      q: 'Status mana yang tepat untuk body yang gagal validasi?',
      options: ['422 Unprocessable Entity', '200 OK', '500 Internal Server Error', '301 Moved Permanently'],
      answer: 0,
      explain:
        'Sintaks JSON benar tetapi nilainya tidak memenuhi aturan, sehingga 422 lebih tepat daripada 400.',
    },
    {
      q: 'Kenapa lebih baik membuat `reqwest::Client` sekali di state daripada setiap permintaan?',
      options: [
        'Karena koneksi di dalam pool-nya bisa dipakai ulang oleh permintaan berikutnya',
        'Karena `Client` hanya bisa dibuat satu kali selama program berjalan',
        'Karena `Client` menyimpan cache isi respons di memori',
        'Karena `Client` baru tidak mendukung HTTPS sebelum dipanaskan',
      ],
      answer: 0,
      explain:
        'Membuat klien baru setiap permintaan membuang keep-alive dan mengulang handshake TLS.',
    },
    {
      q: 'Apa yang dilakukan `with_graceful_shutdown(future)`?',
      options: [
        'Menolak koneksi baru, lalu menyelesaikan permintaan yang berjalan',
        'Mematikan proses segera dan membatalkan semua permintaan',
        'Memulai ulang server setelah semua koneksi terputus',
        'Menunda sinyal berhenti sampai tidak ada klien yang terhubung lagi',
      ],
      answer: 0,
      explain:
        'Future itu biasanya menunggu `SIGINT`/`SIGTERM`; setelah selesai, server berhenti dengan rapi alih-alih memutus koneksi.',
    },
    {
      q: 'Informasi apa yang tidak boleh dikirim ke klien pada respons 500?',
      options: [
        'Detail internal seperti query SQL atau path berkas',
        'Id permintaan yang bisa dicocokkan dengan log server',
        'Pesan umum bahwa terjadi kesalahan di server',
        'Saran untuk mencoba lagi beberapa saat kemudian',
      ],
      answer: 0,
      explain:
        'Detail internal membantu penyerang. Log di server, kirim kalimat umum dan mungkin satu id permintaan untuk korelasi.',
    },
  ],
}
