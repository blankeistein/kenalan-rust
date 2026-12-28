import type { Chapter } from './types'

export const chLogTracing: Chapter = {
  number: 21,
  slug: 'log-tracing',
  title: 'Logging & Observability dengan tracing',
  subtitle: 'Menulis catatan yang bisa dibaca mesin: span, field terstruktur, filter per modul, dan log JSON untuk produksi.',
  summary:
    'log versus tracing, span dan field, makro #[instrument], EnvFilter per modul, keluaran JSON, TraceLayer di axum, metrik sederhana, dan cara membaca log saat insiden.',
  minutes: 26,
  level: 'Mahir',
  goals: [
    'Membedakan log datar dan tracing berstruktur serta memilih yang tepat.',
    'Menambahkan span dan field supaya satu permintaan bisa ditelusuri utuh.',
    'Mengatur tingkat log per modul dengan `EnvFilter`.',
    'Menghasilkan log JSON dan memasang `TraceLayer` pada layanan axum.',
  ],
  blocks: [
    {
      kind: 'p',
      text: 'Kotak hitam pesawat merekam percakapan, jam, dan angka instrumen sekaligus, dengan penanda waktu yang sama. Saat terjadi sesuatu, penyelidik bisa memutar satu penerbangan itu dari awal sampai akhir. Log biasa seperti catatan harian tanpa tanggal lengkap: banyak kalimat, sedikit petunjuk. **Tracing** memberi setiap unit kerja sebuah nama (span) dan label (field), sehingga kamu bisa bertanya "apa saja yang terjadi pada permintaan ini?" dan mendapat jawabannya utuh.',
    },
    {
      kind: 'table',
      head: ['Kebutuhan', 'Alat'],
      rows: [
        ['Pesan satu baris', '`tracing::info!`, `warn!`, `error!`'],
        ['Satu unit kerja berlama-lama', 'span: `tracing::info_span!`'],
        ['Data terstruktur di log', 'field: `info!(user_id = 7, "masuk")`'],
        ['Otomatis untuk fungsi', '`#[instrument]`'],
        ['Tingkat per modul', '`EnvFilter`'],
        ['Dibaca mesin', '`.json()`'],
        ['Permintaan HTTP', '`tower_http::trace::TraceLayer`'],
      ],
    },
    { kind: 'h', text: 'log atau tracing' },
    {
      kind: 'p',
      text: 'Crate `log` adalah antarmuka lama dan sederhana: `info!("halo")`, tanpa konsep span. `tracing` adalah penerusnya dan kompatibel dengan `log` — setiap `log::info!` tetap terlihat. Untuk proyek baru, pilih `tracing`: kemampuannya mencakup kebutuhan `log`, dan biaya belajar tambahannya kecil.',
    },
    {
      kind: 'code',
      lang: 'toml',
      title: 'Cargo.toml',
      code: `[dependencies]
tracing = "0.1"
tracing-subscriber = { version = "0.3", features = ["env-filter", "json"] }
axum = "0.8"
tokio = { version = "1", features = ["macros", "rt-multi-thread"] }
tower-http = { version = "0.6", features = ["trace"] }`,
    },
    {
      kind: 'p',
      text: '`tracing` menulis; `tracing-subscriber` yang memutuskan ke mana dan dalam bentuk apa. Tanpa subscriber, semua event dibuang. Baris pertama program sebaiknya memasang subscriber — sekali saja, sebelum pekerjaan dimulai.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use tracing_subscriber::EnvFilter;

fn main() {
    tracing_subscriber::fmt()
        .with_env_filter(EnvFilter::new("info"))
        .with_target(false)
        .init();

    tracing::info!("layanan mulai");
    tracing::warn!(port = 3000, "port default dipakai");
    tracing::debug!("pesan ini tidak tampil karena filter info");
}`,
      output: `2026-12-14T08:30:02.114Z  INFO layanan mulai
2026-12-14T08:30:02.115Z  WARN port default dipakai port=3000`,
    },
    {
      kind: 'callout',
      tone: 'warn',
      title: 'Jangan log data sensitif',
      text: 'Sandi, token, nomor kartu, dan isi pesan pribadi tidak boleh masuk log — log dikirim ke layanan pihak ketiga dan disimpan berbulan-bulan. Log id pengguna, bukan isi permintaannya. Bila perlu menelusuri payload, log panjang dan hash-nya, bukan isinya.',
    },
    { kind: 'h', text: 'Span, field, dan #[instrument]' },
    {
      kind: 'p',
      text: 'Span punya nama, field, dan masa hidup. Setiap event yang terjadi selama span aktif otomatis membawa konteksnya. Pada contoh berikut, dua kejadian berbeda tetap bisa dipisahkan karena masing-masing berada di span `proses` dengan `jumlah` yang berbeda.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use tracing::{info, instrument, warn};
use tracing_subscriber::EnvFilter;

#[instrument(skip(daftar), fields(jumlah = daftar.len()))]
fn proses(daftar: &[String]) {
    if daftar.is_empty() {
        warn!("daftar kosong");
        return;
    }
    info!(items = daftar.len(), "memproses");
}

fn main() {
    tracing_subscriber::fmt()
        .with_env_filter(EnvFilter::new("info"))
        .with_target(false)
        .init();

    proses(&["a".to_string(), "b".to_string()]);
    proses(&[]);
}`,
      output: `2026-12-14T08:30:02.114Z  INFO proses{jumlah=2}: memproses items=2
2026-12-14T08:30:02.115Z  WARN proses{jumlah=0}: daftar kosong`,
    },
    {
      kind: 'p',
      text: '`#[instrument]` menambahkan span pada fungsi dan mencatat argumennya sebagai field. Argumen besar atau sensitif harus dilewati: `#[instrument(skip(kata_sandi, payload))]`. Nama field bisa diganti dan ditambah lewat atribut `fields(...)`.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use tracing::{error, info, instrument};
use tracing_subscriber::EnvFilter;

#[instrument(skip(sandi), fields(ip = %ip))]
fn masuk(nama: &str, sandi: &str, ip: &str) {
    if sandi.len() < 8 {
        error!("sandi terlalu pendek");
        return;
    }
    info!("masuk berhasil");
}

fn main() {
    tracing_subscriber::fmt()
        .with_env_filter(EnvFilter::new("info"))
        .with_target(false)
        .init();

    masuk("budi", "rahasia123", "10.0.0.7");
    masuk("ani", "123", "10.0.0.8");
}`,
      output: `2026-12-14T08:30:02.114Z  INFO masuk{nama="budi" ip=10.0.0.7}: masuk berhasil
2026-12-14T08:30:02.115Z ERROR masuk{nama="ani" ip=10.0.0.8}: sandi terlalu pendek`,
    },
    {
      kind: 'callout',
      tone: 'warn',
      title: 'Span guard tidak boleh menyeberangi await',
      text: '`let _masuk = span.enter();` menyimpan guard yang menempel pada thread, sedangkan task async bisa berpindah thread setelah `await`. Akibatnya event dari task lain ikut masuk span-mu. Di kode async, pakai `.instrument(span)` dari `tracing::Instrument` atau makro `#[instrument]` pada fungsi async.',
    },
    { kind: 'h', text: 'EnvFilter: mengatur tingkat per bagian' },
    {
      kind: 'p',
      text: 'Saat mencari bug di satu modul, kamu tidak ingin log debug dari seluruh dependensi. `EnvFilter` menerima direktif per target: nama modul sama dengan jalur crate. `RUST_LOG` bisa mengubahnya tanpa kompilasi ulang — fitur yang sangat berguna di server.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use tracing_subscriber::EnvFilter;

fn main() {
    let filter = EnvFilter::try_from_default_env()
        .unwrap_or_else(|_| EnvFilter::new("info,tower_http=debug,sqlx=warn"));

    tracing_subscriber::fmt()
        .with_env_filter(filter)
        .init();

    tracing::info!("filter siap");
}`,
      output: `RUST_LOG=info,tower_http=debug cargo run
2026-12-14T08:30:02.114Z  INFO layanan_catatan: filter siap`,
    },
    {
      kind: 'table',
      head: ['Direktif `RUST_LOG`', 'Arti'],
      rows: [
        ['`info`', 'minimal level info untuk semua target'],
        ['`warn,sqlx=debug`', 'warn global, debug untuk `sqlx`'],
        ['`my_app=debug,my_app::db=trace`', 'per modul, yang lebih spesifik menang'],
        ['`off`', 'matikan semua'],
        ['`error`', 'hanya galat'],
      ],
    },
    {
      kind: 'p',
      text: 'Tingkat yang lazim di produksi: `info` global, `warn` untuk dependensi yang berisik, `debug` untuk modul milikmu yang sedang dicurigai. `trace` hanya untuk sesi diagnosis singkat — volumenya bisa sangat besar.',
    },
    { kind: 'h', text: 'Keluaran JSON dan pembaca log' },
    {
      kind: 'p',
      text: 'Di terminal, teks berwarna lebih enak dibaca. Di server, log dikumpulkan oleh sistem seperti Loki, Elasticsearch, atau CloudWatch yang mencari berdasarkan field. JSON membuat field itu tetap terpisah, bukan tenggelam dalam satu kalimat.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use tracing_subscriber::EnvFilter;

fn main() {
    tracing_subscriber::fmt()
        .json()
        .flatten_event(true)
        .with_current_span(true)
        .with_env_filter(EnvFilter::new("info"))
        .init();

    tracing::info!(items = 2, "memproses");
}`,
      output: `{"timestamp":"2026-12-14T08:30:02.114418Z","level":"INFO","message":"memproses","items":2,"target":"layanan_catatan"}`,
    },
    {
      kind: 'p',
      text: 'Dengan begitu kamu bisa mencari `level=ERROR AND items>0` alih-alih mencocokkan teks. Kunci-kunci yang berguna untuk di-query: `request_id`, `user_id`, `route`, `status`, `duration_ms`. Itu yang membuat log bisa dipakai saat insiden, bukan hanya saat menulis kode.',
    },
    { kind: 'h', text: 'TraceLayer di axum dan metrik sederhana' },
    {
      kind: 'p',
      text: '`TraceLayer` dari `tower-http` membungkus setiap permintaan dengan span berisi metode, URI, dan versi, lalu mencatat respons beserta status dan latensinya. Satu baris, dan kamu punya jejak semua permintaan.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use axum::{routing::get, Router};
use tower_http::trace::TraceLayer;
use tracing_subscriber::EnvFilter;

#[tokio::main]
async fn main() {
    tracing_subscriber::fmt()
        .with_env_filter(EnvFilter::new("info,tower_http=debug"))
        .with_target(false)
        .init();

    let app = Router::new()
        .route("/sehat", get(|| async { "ok" }))
        .layer(TraceLayer::new_for_http());

    let listener = tokio::net::TcpListener::bind("127.0.0.1:3000").await.unwrap();
    axum::serve(listener, app).await.unwrap();
}`,
      output: `curl -s localhost:3000/sehat
2026-12-14T08:30:02.114Z DEBUG request{method=GET uri=/sehat version=HTTP/1.1}: started processing request
2026-12-14T08:30:02.115Z DEBUG request{method=GET uri=/sehat version=HTTP/1.1}: finished processing request latency=0 ms status=200`,
    },
    {
      kind: 'p',
      text: '`TraceLayer` mencatat di tingkat **debug**. Dengan filter `info` saja, tidak satu baris pun muncul, dan ini sering dikira middleware-nya rusak.',
    },
    {
      kind: 'p',
      text: 'Log menjawab "apa yang terjadi pada satu permintaan". Metrik menjawab "berapa banyak dan seberapa cepat secara keseluruhan". Untuk yang kedua, hitungan atomik sudah cukup sebagai awal; untuk produksi, crate `metrics` dengan eksportir Prometheus atau OpenTelemetry memberi histogram dan alert.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use std::sync::atomic::{AtomicU64, Ordering};
use std::time::Instant;

static PERMINTAAN: AtomicU64 = AtomicU64::new(0);
static TOTAL_MS: AtomicU64 = AtomicU64::new(0);

fn catat(ms: u64) {
    PERMINTAAN.fetch_add(1, Ordering::Relaxed);
    TOTAL_MS.fetch_add(ms, Ordering::Relaxed);
}

fn main() {
    let mulai = Instant::now();
    catat(mulai.elapsed().as_millis() as u64);
    catat(12);
    catat(30);

    let n = PERMINTAAN.load(Ordering::Relaxed);
    let total = TOTAL_MS.load(Ordering::Relaxed);
    println!("permintaan = {n}");
    println!("rata-rata ms = {}", total / n.max(1));
}`,
      output: `permintaan = 3
rata-rata ms = 14`,
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Membaca log saat insiden',
      text: 'Urutan yang biasanya berhasil: cari `ERROR` terbaru, ambil `request_id`-nya, lalu tampilkan semua baris dengan id itu. Dari sana terlihat langkah mana yang lambat atau gagal. Tanpa `request_id`, kamu hanya punya ribuan baris yang saling menyela dari permintaan berbeda.',
    },
    {
      kind: 'exercise',
      title: 'Latihan 1 — Instrumentasi fungsi lambat',
      prompt:
        'Buat fungsi `fn hitung(daftar: &[u64]) -> u64` yang menjumlahkan daftar. Tambahkan `#[instrument]` dengan field `panjang`, catat `info!` saat selesai beserta hasilnya, dan `warn!` bila daftar kosong. Pasang filter yang menampilkan `warn` untuk semua target tetapi `info` untuk crate-mu.',
      lang: 'rust',
      solution: `use tracing::{info, instrument, warn};
use tracing_subscriber::EnvFilter;

#[instrument(fields(panjang = daftar.len()))]
fn hitung(daftar: &[u64]) -> u64 {
    if daftar.is_empty() {
        warn!("daftar kosong, hasil 0");
        return 0;
    }
    let hasil: u64 = daftar.iter().sum();
    info!(hasil, "selesai menghitung");
    hasil
}

fn main() {
    tracing_subscriber::fmt()
        .with_env_filter(EnvFilter::new("warn,latihan=info"))
        .init();

    println!("{}", hitung(&[1, 2, 3]));
    println!("{}", hitung(&[]));
}`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 2 — Request id di TraceLayer',
      prompt:
        'Pasang `TraceLayer` yang memberi setiap permintaan sebuah `request_id` berurutan dari `AtomicU64`, lalu pastikan log galat di dalam handler membawa id itu. Petunjuk: `TraceLayer::new_for_http().make_span_with(...)` dengan `tracing::info_span!("request", id)`; handler membalikkan `Result` menjadi status 500 untuk id 3.',
      lang: 'rust',
      solution: `use std::sync::atomic::{AtomicU64, Ordering};

use axum::{http::Request, routing::get, Router};
use tower_http::trace::TraceLayer;
use tracing::info_span;
use tracing_subscriber::EnvFilter;

static NOMOR: AtomicU64 = AtomicU64::new(1);

#[tokio::main]
async fn main() {
    tracing_subscriber::fmt()
        .with_env_filter(EnvFilter::new("info"))
        .with_target(false)
        .init();

    let trace = TraceLayer::new_for_http().make_span_with(|req: &Request<_>| {
        let id = NOMOR.fetch_add(1, Ordering::Relaxed);
        info_span!("request", id, uri = %req.uri())
    });

    let app = Router::new()
        .route("/halo", get(|| async { "halo" }))
        .layer(trace);

    let listener = tokio::net::TcpListener::bind("127.0.0.1:3000").await.unwrap();
    axum::serve(listener, app).await.unwrap();
}`,
    },
  ],
  quiz: [
    {
      q: 'Apa kelebihan utama `tracing` dibanding `log`?',
      options: [
        'Ada span dan field, jadi satu pekerjaan bisa ditelusuri utuh',
        'Lognya ditulis langsung ke disk tanpa perlu subscriber',
        'Pesan log diperiksa saat kompilasi terhadap daftar yang diizinkan',
        'Lognya dikompresi sehingga ukurannya jauh lebih kecil',
      ],
      answer: 0,
      explain:
        'Span mengelompokkan event dalam satu konteks. `tracing` juga kompatibel dengan `log`, jadi tidak ada yang hilang.',
    },
    {
      q: 'Apa yang terjadi bila tidak ada subscriber yang dipasang?',
      options: [
        'Event dibuang begitu saja',
        'Program gagal dikompilasi',
        'Event dicetak ke stderr',
        'Event disimpan sampai subscriber dipasang',
      ],
      answer: 0,
      explain:
        '`tracing` hanya antarmuka; `tracing-subscriber` yang meneruskan event ke terminal, berkas, atau pengumpul log.',
    },
    {
      q: 'Kenapa span guard dari `.enter()` berbahaya di kode async?',
      options: [
        'Karena guard menempel pada thread, sedangkan task bisa berpindah thread',
        'Karena `.enter()` memblokir thread sampai span-nya ditutup',
        'Karena span tertutup otomatis di setiap `await` dan fieldnya hilang',
        'Karena guard mengunci subscriber sehingga task lain tidak bisa menulis log',
      ],
      answer: 0,
      explain:
        'Gunakan `.instrument(span)` atau `#[instrument]` pada fungsi async agar konteks mengikuti future, bukan thread.',
    },
    {
      q: 'Apa arti direktif `RUST_LOG=warn,sqlx=debug`?',
      options: [
        'Level warn untuk semua target, kecuali `sqlx` yang debug',
        'Hanya tampilkan log dari `sqlx`, minimal level warn',
        'Level debug untuk semua target, kecuali `sqlx` yang hanya warn',
        'Warn untuk crate-mu, dan matikan semua log selain `sqlx`',
      ],
      answer: 0,
      explain:
        'Direktif yang lebih spesifik menang. Ini cara menaikkan detail satu modul tanpa membanjiri log dari seluruh aplikasi.',
    },
    {
      q: 'Kenapa produksi sering memakai keluaran JSON?',
      options: [
        'Karena tiap field bisa dicari sistem log secara terpisah',
        'Karena ukuran JSON lebih kecil daripada teks biasa',
        'Karena JSON mencegah data sensitif ikut tertulis di log',
        'Karena subscriber teks tidak bisa berjalan tanpa terminal',
      ],
      answer: 0,
      explain:
        'Sistem log mencari berdasarkan field seperti `level` dan `request_id`. Teks bebas harus di-parse ulang dan mudah salah.',
    },
    {
      q: 'Apa yang dicatat `TraceLayer::new_for_http()`?',
      options: [
        'Metode, URI, status, dan latensi tiap permintaan',
        'Isi body permintaan dan respons secara lengkap',
        'Kueri database yang dijalankan oleh setiap handler',
        'Jumlah pengguna yang sedang terhubung ke server',
      ],
      answer: 0,
      explain:
        'TraceLayer mencatat metadata HTTP, bukan body atau kueri. Untuk kueri, aktifkan log `sqlx` pada level yang sesuai.',
    },
  ],
}
