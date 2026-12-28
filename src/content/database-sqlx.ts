import type { Chapter } from './types'

export const chDatabaseSqlx: Chapter = {
  number: 20,
  slug: 'database-sqlx',
  title: 'Database dengan sqlx',
  subtitle: 'SQL yang tetap SQL, tetapi diperiksa saat kompilasi: pool, migrasi, transaksi, dan pemetaan galat ke status HTTP.',
  summary:
    'SQLite dan Postgres, SqlitePool, query! dan query_as!, migrasi dengan sqlx-cli, transaksi, pemetaan galat database, serta uji dengan #[sqlx::test].',
  minutes: 40,
  level: 'Mahir',
  goals: [
    'Menyambung `sqlx` ke SQLite/Postgres dengan pool koneksi yang benar.',
    'Memakai `query!`/`query_as!` agar kueri diperiksa saat kompilasi.',
    'Menjalankan migrasi berversi dan membungkus perubahan dalam transaksi.',
    'Memetakan galat database ke status HTTP dan menguji dengan database sekali pakai.',
  ],
  blocks: [
    {
      kind: 'p',
      text: 'Gudang yang tertata punya rak bernomor dan buku catatan barang masuk-keluar. Tanpa buku itu, dua orang bisa mengambil barang yang sama dan stoknya jadi dusta. Database adalah buku catatan bersama untuk program: satu tempat yang tahu keadaan sebenarnya, bisa diakses banyak pekerja sekaligus, dan tetap benar walau listrik mati di tengah pencatatan. `sqlx` adalah cara Rust membaca dan menulis buku itu — bukan ORM yang menyembunyikan SQL, melainkan pembantu yang memeriksa SQL-mu terhadap skema nyata saat kompilasi.',
    },
    {
      kind: 'table',
      head: ['Kebutuhan', 'Alat'],
      rows: [
        ['Kumpulan koneksi', '`SqlitePool` / `PgPool`'],
        ['Kueri diperiksa kompilasi', '`sqlx::query!`, `sqlx::query_as!`'],
        ['Kueri dinamis', '`sqlx::query`, `query_as::<_, T>`'],
        ['Satu nilai', '`query_scalar`'],
        ['Perubahan bertahap', '`sqlx::migrate!` + `sqlx-cli`'],
        ['Atomik semua-atau-tidak', '`pool.begin()` … `commit()`'],
        ['Database khusus uji', '`#[sqlx::test]`'],
      ],
    },
    { kind: 'h', text: 'SQLite atau Postgres' },
    {
      kind: 'p',
      text: 'SQLite adalah satu berkas di disk: tanpa server, tanpa akun, sangat cocok untuk CLI, aplikasi desktop, dan uji. Postgres adalah server terpisah dengan tipe kaya, konkurensi tulis lebih baik, dan `TIMESTAMPTZ` yang benar. Mulailah dari SQLite; pindah ke Postgres saat butuh banyak penulis serentak atau tipe khusus seperti `jsonb` dan array.',
    },
    {
      kind: 'code',
      lang: 'toml',
      title: 'Cargo.toml',
      code: `[package]
name = "layanan-catatan"
version = "0.1.0"
edition = "2024"

[dependencies]
sqlx = { version = "0.8", features = ["runtime-tokio", "sqlite", "migrate", "macros"] }
tokio = { version = "1", features = ["macros", "rt-multi-thread"] }
axum = "0.8"
serde = { version = "1", features = ["derive"] }
anyhow = "1"

# Untuk Postgres, ganti "sqlite" dengan "postgres" dan pakai PgPool.`,
    },
    {
      kind: 'code',
      lang: 'bash',
      title: '.env',
      code: `DATABASE_URL=sqlite:catatan.db?mode=rwc`,
    },
    {
      kind: 'callout',
      tone: 'info',
      title: 'mode=rwc',
      text: 'Tanpa `mode=rwc`, SQLite menolak membuka berkas yang belum ada. `rwc` berarti read-write-create: berkas dibuat saat pertama kali dibuka. Untuk Postgres, alamatnya berbentuk `postgres://user:sandi@localhost/nama_db`.',
    },
    { kind: 'h', text: 'Pool dan kueri pertama' },
    {
      kind: 'p',
      text: 'Pool adalah kolam koneksi siap pakai. Membuat koneksi baru untuk setiap permintaan mahal karena butuh handshake dan, di Postgres, autentikasi. Pool memegang beberapa koneksi dan meminjamkannya; `max_connections` mencegah aplikasi menghabiskan batas koneksi server.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use sqlx::sqlite::SqlitePoolOptions;

#[tokio::main]
async fn main() -> Result<(), sqlx::Error> {
    let pool = SqlitePoolOptions::new()
        .max_connections(5)
        .connect("sqlite:catatan.db?mode=rwc")
        .await?;

    sqlx::query("CREATE TABLE IF NOT EXISTS catatan (id INTEGER PRIMARY KEY, isi TEXT NOT NULL)")
        .execute(&pool)
        .await?;

    let hasil = sqlx::query("INSERT INTO catatan (isi) VALUES (?)")
        .bind("beli kopi")
        .execute(&pool)
        .await?;
    println!("id baru = {}", hasil.last_insert_rowid());

    let baris: (i64, String) = sqlx::query_as("SELECT id, isi FROM catatan WHERE id = ?")
        .bind(hasil.last_insert_rowid())
        .fetch_one(&pool)
        .await?;
    println!("{baris:?}");

    let jumlah: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM catatan")
        .fetch_one(&pool)
        .await?;
    println!("jumlah = {jumlah}");
    Ok(())
}`,
      output: `id baru = 1
(1, "beli kopi")
jumlah = 1`,
    },
    {
      kind: 'table',
      head: ['Metode', 'Dipakai saat'],
      rows: [
        ['`execute`', '`INSERT`/`UPDATE`/`DELETE`, butuh `rows_affected`'],
        ['`fetch_one`', 'kueri yang pasti memberi tepat satu baris'],
        ['`fetch_optional`', 'baris mungkin tidak ada (`Option<T>`)'],
        ['`fetch_all`', 'daftar hasil'],
        ['`fetch`', 'streaming untuk hasil sangat besar'],
      ],
    },
    {
      kind: 'p',
      text: 'Perhatikan `?` pada placeholder. Itu gaya SQLite dan MySQL; di Postgres kamu harus menulis `$1`, `$2`, dan seterusnya, karena sqlx mengirim SQL-mu apa adanya tanpa menerjemahkannya. Selalu pakai `bind()` — jangan menyusun SQL dengan `format!`. Itu pintu masuk SQL injection.',
    },
    { kind: 'h', text: 'query! yang diperiksa saat kompilasi' },
    {
      kind: 'p',
      text: '`query!` adalah versi yang memeriksa SQL-mu saat `cargo build`: nama tabel, nama kolom, dan tipe hasil dicocokkan dengan database sungguhan lewat `DATABASE_URL`. Salah tulis kolom menjadi galat kompilasi, bukan panic saat produksi. `query_as!` sekaligus memetakan hasil ke struct.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use sqlx::sqlite::SqlitePool;

#[derive(Debug)]
struct Catatan {
    id: i64,
    isi: String,
}

#[tokio::main]
async fn main() -> Result<(), sqlx::Error> {
    let pool = SqlitePool::connect("sqlite:catatan.db?mode=rwc").await?;

    let daftar = sqlx::query_as!(
        Catatan,
        "SELECT id, isi FROM catatan ORDER BY id"
    )
    .fetch_all(&pool)
    .await?;

    for c in &daftar {
        println!("{}: {}", c.id, c.isi);
    }
    Ok(())
}`,
      output: `1: beli kopi`,
    },
    {
      kind: 'callout',
      tone: 'warn',
      title: 'Build tanpa database',
      text: '`query!` butuh akses database saat kompilasi, termasuk di CI. Jalankan `cargo sqlx prepare` untuk menyimpan metadata ke folder `.sqlx`, commit folder itu, lalu build dengan `SQLX_OFFLINE=true`. Tanpa langkah ini, build CI akan gagal karena tidak bisa menghubungi database.',
    },
    {
      kind: 'p',
      text: 'Kalau kueri memang dinamis — kolom urut dipilih pengguna, filter disusun runtime — pakai `query_as::<_, Catatan>(...)` tanpa tanda seru. Ia tidak diperiksa kompilasi, jadi tanggung jawab tipe ada di kamu.',
    },
    { kind: 'h', text: 'Migrasi dengan sqlx-cli' },
    {
      kind: 'p',
      text: 'Skema berubah seiring waktu, dan `CREATE TABLE IF NOT EXISTS` di `main` tidak cukup: kolom baru tidak akan pernah ditambahkan ke database lama. Migrasi berversi menyimpan urutan perubahan sehingga setiap environment — laptop, staging, produksi — bisa mencapai skema yang sama.',
    },
    {
      kind: 'code',
      lang: 'bash',
      title: 'Terminal',
      code: `cargo install sqlx-cli --no-default-features --features sqlite,rustls
sqlx database create
sqlx migrate add buat_catatan
sqlx migrate run`,
      output: `Creating migrations/20261214090000_buat_catatan.sql
Applied 20261214090000_buat_catatan (12ms)`,
    },
    {
      kind: 'code',
      lang: 'text',
      title: 'migrations/20261214090000_buat_catatan.sql',
      code: `CREATE TABLE catatan (
    id INTEGER PRIMARY KEY,
    isi TEXT NOT NULL,
    dibuat_pada TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_catatan_isi ON catatan (isi);`,
    },
    {
      kind: 'p',
      text: 'Untuk Postgres, `CURRENT_TIMESTAMP` paling baik diganti `TIMESTAMPTZ NOT NULL DEFAULT now()` — ingat aturan menyimpan waktu dalam UTC. Di kode, jalankan migrasi saat start memakai makro yang menanam isi folder `migrations/` ke biner.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use sqlx::sqlite::SqlitePool;

#[tokio::main]
async fn main() -> anyhow::Result<()> {
    let pool = SqlitePool::connect("sqlite:catatan.db?mode=rwc").await?;
    sqlx::migrate!().run(&pool).await?;
    println!("skema siap");
    Ok(())
}`,
      output: `skema siap`,
    },
    {
      kind: 'p',
      text: 'Aturan migrasi yang menyelamatkan: migrasi yang sudah dijalankan di lingkungan lain **tidak boleh diedit**. Tambahkan migrasi baru untuk memperbaiki. Menghapus kolom langsung berisiko; langkah amannya adalah berhenti menulis ke kolom itu dulu, lalu hapus di rilis berikutnya.',
    },
    { kind: 'h', text: 'Transaksi' },
    {
      kind: 'p',
      text: 'Transfer uang tidak boleh setengah jadi. Transaksi mengelompokkan beberapa pernyataan: semua berhasil, atau tidak satu pun. Di sqlx, transaksi dimulai dengan `pool.begin()`; ia di-*rollback* otomatis bila `Transaction` di-drop tanpa `commit()`. Itu berarti `?` yang mengembalikan galat sudah cukup untuk membatalkan semuanya.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use sqlx::{Sqlite, SqlitePool, Transaction};

async fn transfer(
    pool: &SqlitePool,
    dari: i64,
    ke: i64,
    jumlah: i64,
) -> Result<i64, String> {
    let mut tx: Transaction<'_, Sqlite> = pool
        .begin()
        .await
        .map_err(|e| format!("gagal mulai transaksi: {e}"))?;

    let saldo: i64 = sqlx::query_scalar("SELECT saldo FROM rekening WHERE id = ?")
        .bind(dari)
        .fetch_one(&mut *tx)
        .await
        .map_err(|e| format!("rekening asal tidak ada: {e}"))?;

    if saldo < jumlah {
        return Err(format!("saldo kurang: {saldo} < {jumlah}"));
    }

    sqlx::query("UPDATE rekening SET saldo = saldo - ? WHERE id = ?")
        .bind(jumlah)
        .bind(dari)
        .execute(&mut *tx)
        .await
        .map_err(|e| format!("gagal mengurangi: {e}"))?;

    sqlx::query("UPDATE rekening SET saldo = saldo + ? WHERE id = ?")
        .bind(jumlah)
        .bind(ke)
        .execute(&mut *tx)
        .await
        .map_err(|e| format!("gagal menambah: {e}"))?;

    let sisa: i64 = sqlx::query_scalar("SELECT saldo FROM rekening WHERE id = ?")
        .bind(dari)
        .fetch_one(&mut *tx)
        .await
        .map_err(|e| format!("gagal memeriksa: {e}"))?;

    tx.commit().await.map_err(|e| format!("gagal commit: {e}"))?;
    Ok(sisa)
}`,
    },
    {
      kind: 'callout',
      tone: 'warn',
      title: 'Jangan menahan transaksi saat menunggu jaringan',
      text: 'Transaksi memegang kunci baris. Kalau di dalamnya kamu memanggil API lambat, transaksi lain akan menunggu dan pool bisa habis. Kumpulkan keputusan dulu, buka transaksi, lakukan perubahan secepat mungkin, commit — lalu panggil layanan luar.',
    },
    { kind: 'h', text: 'Memetakan galat database' },
    {
      kind: 'p',
      text: 'Galat database bukan satu jenis. "Baris tidak ada", "melanggar unique", "pool habis", dan "bug SQL" butuh jawaban berbeda. Petakan sejak awal supaya handler tidak perlu tahu detail `sqlx::Error`.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use sqlx::{Error, SqlitePool};

#[derive(Debug)]
enum GalatSimpan {
    Duplikat,
    TidakAda,
    Sibuk,
    Lain(String),
}

fn petakan(e: Error) -> GalatSimpan {
    match e {
        Error::RowNotFound => GalatSimpan::TidakAda,
        Error::PoolTimedOut => GalatSimpan::Sibuk,
        Error::Database(db) if db.is_unique_violation() => GalatSimpan::Duplikat,
        lain => GalatSimpan::Lain(lain.to_string()),
    }
}

async fn simpan(pool: &SqlitePool, isi: &str) -> Result<i64, GalatSimpan> {
    let hasil = sqlx::query("INSERT INTO catatan (isi) VALUES (?)")
        .bind(isi)
        .execute(pool)
        .await
        .map_err(petakan)?;
    Ok(hasil.last_insert_rowid())
}`,
    },
    {
      kind: 'table',
      head: ['Galat', 'Status HTTP', 'Pesan ke klien'],
      rows: [
        ['`RowNotFound`', '404', '"catatan tidak ditemukan"'],
        ['`is_unique_violation`', '409', '"data itu sudah ada"'],
        ['`PoolTimedOut`', '503', '"server sibuk, coba lagi"'],
        ['`Database` lain', '500', '"galat internal" (detail hanya di log)'],
        ['`Configuration`/`Protocol`', '500', '"galat internal"'],
      ],
    },
    { kind: 'h', text: 'sqlx di axum dan uji dengan #[sqlx::test]' },
    {
      kind: 'p',
      text: 'Pool bersifat `Clone` dan sudah memegang `Arc` di dalamnya, jadi ia bisa langsung masuk ke `State`. Jangan bungkus dengan `Arc<Mutex<_>>` — itu akan membuat semua permintaan antre padahal pool sudah mengatur konkurensi.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use axum::{extract::State, routing::get, Json, Router};
use serde::Serialize;
use sqlx::SqlitePool;

#[derive(Clone)]
struct App {
    pool: SqlitePool,
}

#[derive(Serialize, sqlx::FromRow)]
struct Catatan {
    id: i64,
    isi: String,
}

async fn daftar(State(app): State<App>) -> Result<Json<Vec<Catatan>>, String> {
    let rows = sqlx::query_as::<_, Catatan>("SELECT id, isi FROM catatan ORDER BY id")
        .fetch_all(&app.pool)
        .await
        .map_err(|e| e.to_string())?;
    Ok(Json(rows))
}

#[tokio::main]
async fn main() -> anyhow::Result<()> {
    let pool = SqlitePool::connect("sqlite:catatan.db?mode=rwc").await?;
    sqlx::migrate!().run(&pool).await?;

    let app = Router::new()
        .route("/catatan", get(daftar))
        .with_state(App { pool });

    let listener = tokio::net::TcpListener::bind("127.0.0.1:3000").await?;
    axum::serve(listener, app).await?;
    Ok(())
}`,
    },
    {
      kind: 'code',
      lang: 'bash',
      title: 'Terminal',
      code: `curl -s localhost:3000/catatan`,
      output: `[{"id":1,"isi":"beli kopi"}]`,
    },
    {
      kind: 'p',
      text: 'Untuk uji, `#[sqlx::test]` membuat database baru untuk setiap test, menjalankan semua migrasi, lalu menghapusnya. Tidak ada test yang saling mengotori, dan kamu tidak perlu membongkar-pasang berkas SQLite.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs (mod uji)',
      code: `#[cfg(test)]
mod tests {
    use sqlx::SqlitePool;

    #[sqlx::test]
    async fn simpan_lalu_ambil(pool: SqlitePool) -> sqlx::Result<()> {
        sqlx::query("INSERT INTO catatan (isi) VALUES (?)")
            .bind("uji")
            .execute(&pool)
            .await?;

        let isi: String = sqlx::query_scalar("SELECT isi FROM catatan")
            .fetch_one(&pool)
            .await?;
        assert_eq!(isi, "uji");
        Ok(())
    }

    #[sqlx::test]
    async fn isi_ganda_ditolak(pool: SqlitePool) -> sqlx::Result<()> {
        sqlx::query("CREATE UNIQUE INDEX idx_isi ON catatan (isi)")
            .execute(&pool)
            .await?;
        sqlx::query("INSERT INTO catatan (isi) VALUES ('a')")
            .execute(&pool)
            .await?;

        let galat = sqlx::query("INSERT INTO catatan (isi) VALUES ('a')")
            .execute(&pool)
            .await
            .unwrap_err();

        let db = galat.as_database_error().expect("galat database");
        assert!(db.is_unique_violation());
        Ok(())
    }
}`,
      output: `running 2 tests
test tests::isi_ganda_ditolak ... ok
test tests::simpan_lalu_ambil ... ok

test result: ok. 2 passed; 0 failed`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 1 — Tabel buku dan endpoint',
      prompt:
        'Tambahkan migrasi yang membuat tabel `buku (id INTEGER PRIMARY KEY, judul TEXT NOT NULL, tahun INTEGER NOT NULL)`. Buat struct `Buku` dengan `sqlx::FromRow`, lalu endpoint `GET /buku` yang mengembalikan JSON daftar buku diurutkan berdasarkan tahun. Isi dua buku lewat migrasi kedua atau lewat kueri saat start.',
      lang: 'rust',
      solution: `use axum::{extract::State, routing::get, Json, Router};
use serde::Serialize;
use sqlx::SqlitePool;

#[derive(Clone)]
struct App {
    pool: SqlitePool,
}

#[derive(Serialize, sqlx::FromRow)]
struct Buku {
    id: i64,
    judul: String,
    tahun: i64,
}

async fn daftar(State(app): State<App>) -> Result<Json<Vec<Buku>>, String> {
    let rows = sqlx::query_as::<_, Buku>(
        "SELECT id, judul, tahun FROM buku ORDER BY tahun",
    )
    .fetch_all(&app.pool)
    .await
    .map_err(|e| e.to_string())?;
    Ok(Json(rows))
}

#[tokio::main]
async fn main() -> anyhow::Result<()> {
    let pool = SqlitePool::connect("sqlite:buku.db?mode=rwc").await?;
    sqlx::migrate!().run(&pool).await?;

    let app = Router::new()
        .route("/buku", get(daftar))
        .with_state(App { pool });

    let listener = tokio::net::TcpListener::bind("127.0.0.1:3000").await?;
    axum::serve(listener, app).await?;
    Ok(())
}

// migrations/20261214091000_buat_buku.sql
// CREATE TABLE buku (
//     id INTEGER PRIMARY KEY,
//     judul TEXT NOT NULL,
//     tahun INTEGER NOT NULL
// );
// INSERT INTO buku (judul, tahun) VALUES
//     ('Pemrograman Rust', 2018),
//     ('Sistem Terdistribusi', 2021);`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 2 — Transaksi yang membatalkan diri',
      prompt:
        'Lengkapi `transfer` dari materi sehingga: saldo asal tidak boleh negatif, dan bila penambahan ke rekening tujuan gagal, saldo asal tetap utuh. Uji dengan database sementara berisi dua rekening bersaldo 100 dan 50, lalu transfer 80 dan transfer 200.',
      lang: 'rust',
      solution: `use sqlx::SqlitePool;

async fn transfer(
    pool: &SqlitePool,
    dari: i64,
    ke: i64,
    jumlah: i64,
) -> Result<(), String> {
    let mut tx = pool.begin().await.map_err(|e| e.to_string())?;

    let saldo: i64 = sqlx::query_scalar("SELECT saldo FROM rekening WHERE id = ?")
        .bind(dari)
        .fetch_one(&mut *tx)
        .await
        .map_err(|e| e.to_string())?;

    if saldo < jumlah {
        return Err(format!("saldo kurang: {saldo} < {jumlah}"));
    }

    sqlx::query("UPDATE rekening SET saldo = saldo - ? WHERE id = ?")
        .bind(jumlah)
        .bind(dari)
        .execute(&mut *tx)
        .await
        .map_err(|e| e.to_string())?;

    sqlx::query("UPDATE rekening SET saldo = saldo + ? WHERE id = ?")
        .bind(jumlah)
        .bind(ke)
        .execute(&mut *tx)
        .await
        .map_err(|e| e.to_string())?;

    tx.commit().await.map_err(|e| e.to_string())
}

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let pool = SqlitePool::connect(":memory:").await?;
    sqlx::query("CREATE TABLE rekening (id INTEGER PRIMARY KEY, saldo INTEGER NOT NULL)")
        .execute(&pool)
        .await?;
    sqlx::query("INSERT INTO rekening (id, saldo) VALUES (1, 100), (2, 50)")
        .execute(&pool)
        .await?;

    println!("{:?}", transfer(&pool, 1, 2, 80).await);
    println!("{:?}", transfer(&pool, 1, 2, 200).await);

    let semua: Vec<(i64, i64)> =
        sqlx::query_as("SELECT id, saldo FROM rekening ORDER BY id")
            .fetch_all(&pool)
            .await?;
    println!("{semua:?}");
    Ok(())
}`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 3 — Uji pemetaan galat',
      prompt:
        'Tulis `#[sqlx::test]` yang membuat unique index pada `catatan.isi`, menyisipkan `"a"`, lalu menyisipkan `"a"` lagi. Petakan galatnya memakai fungsi `petakan` dari materi dan pastikan hasilnya `GalatSimpan::Duplikat`. Tambahkan satu test lagi untuk `fetch_one` yang tidak menemukan baris dan harus menjadi `GalatSimpan::TidakAda`.',
      lang: 'rust',
      solution: `use sqlx::{Error, SqlitePool};

#[derive(Debug, PartialEq)]
enum GalatSimpan {
    Duplikat,
    TidakAda,
    Sibuk,
    Lain(String),
}

fn petakan(e: Error) -> GalatSimpan {
    match e {
        Error::RowNotFound => GalatSimpan::TidakAda,
        Error::PoolTimedOut => GalatSimpan::Sibuk,
        Error::Database(db) if db.is_unique_violation() => GalatSimpan::Duplikat,
        lain => GalatSimpan::Lain(lain.to_string()),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[sqlx::test]
    async fn duplikat_dikenali(pool: SqlitePool) -> sqlx::Result<()> {
        sqlx::query("CREATE UNIQUE INDEX idx_isi ON catatan (isi)")
            .execute(&pool)
            .await?;
        sqlx::query("INSERT INTO catatan (isi) VALUES ('a')")
            .execute(&pool)
            .await?;

        let galat = sqlx::query("INSERT INTO catatan (isi) VALUES ('a')")
            .execute(&pool)
            .await
            .map_err(petakan)
            .unwrap_err();

        assert_eq!(galat, GalatSimpan::Duplikat);
        Ok(())
    }

    #[sqlx::test]
    async fn baris_hilang_dikenali(pool: SqlitePool) -> sqlx::Result<()> {
        let galat = sqlx::query_as::<_, (i64,)>("SELECT id FROM catatan WHERE id = 999")
            .fetch_one(&pool)
            .await
            .map_err(petakan)
            .unwrap_err();

        assert_eq!(galat, GalatSimpan::TidakAda);
        Ok(())
    }
}`,
    },
  ],
  quiz: [
    {
      q: 'Apa fungsi pool koneksi?',
      options: [
        'Meminjamkan koneksi siap pakai supaya tidak perlu membuka yang baru',
        'Menyimpan hasil kueri supaya kueri yang sama tidak diulang',
        'Menjalankan beberapa kueri dalam satu transaksi besar',
        'Membagi tabel besar ke beberapa server database',
      ],
      answer: 0,
      explain:
        'Membuka koneksi mahal. Pool meminjamkan koneksi yang sudah siap dan membatasinya dengan `max_connections`.',
    },
    {
      q: 'Apa kelebihan `sqlx::query!` dibanding `sqlx::query`?',
      options: [
        'SQL dan tipe hasilnya diperiksa terhadap skema database saat kompilasi',
        'Kuerinya disimpan sebagai prepared statement sehingga lebih cepat',
        'Tabel yang belum ada akan dibuat otomatis saat program dimulai',
        'Parameternya tidak perlu diisi karena dibaca dari struct',
      ],
      answer: 0,
      explain:
        'Makro `query!` menghubungi database saat build (atau memakai cache `.sqlx`) sehingga salah nama kolom gagal kompilasi.',
    },
    {
      q: 'Bagaimana build CI tanpa database tetap bisa memakai `query!`?',
      options: [
        'Simpan metadata dengan `cargo sqlx prepare`, lalu set `SQLX_OFFLINE=true`',
        'Set `DATABASE_URL` ke string kosong supaya pemeriksaan dilewati',
        'Ganti semua `query!` dengan `query` memakai feature flag khusus CI',
        'Jalankan `cargo build --offline` setelah `cargo fetch`',
      ],
      answer: 0,
      explain:
        '`cargo sqlx prepare` menyimpan metadata kueri ke `.sqlx`, yang dibaca saat offline. Folder itu harus ikut di-commit.',
    },
    {
      q: 'Apa yang terjadi bila `Transaction` di-drop tanpa `commit()`?',
      options: [
        'Semua perubahannya dibatalkan',
        'Perubahannya disimpan, karena drop dianggap selesai',
        'Program panic supaya bug-nya segera terlihat',
        'Koneksinya terkunci sampai batas waktu habis',
      ],
      answer: 0,
      explain:
        'Drop pada transaksi menjalankan rollback. Itu sebabnya `?` yang mengembalikan galat sudah membatalkan seluruh perubahan.',
    },
    {
      q: 'Kenapa menyusun SQL dengan `format!` berbahaya?',
      options: [
        'Karena input pengguna bisa berubah menjadi perintah SQL',
        'Karena `format!` menghasilkan `String`, sedangkan sqlx butuh `&str`',
        'Karena kueri yang panjang akan terpotong oleh database',
        'Karena tanda kutip di dalam SQL dihapus oleh `format!`',
      ],
      answer: 0,
      explain:
        '`bind()` mengirim nilai sebagai parameter terpisah, sehingga tidak pernah ditafsirkan sebagai perintah.',
    },
    {
      q: 'Galat database mana yang paling tepat dipetakan ke 409 Conflict?',
      options: [
        'Pelanggaran unique constraint',
        '`RowNotFound`',
        '`PoolTimedOut`',
        'Pelanggaran `NOT NULL`',
      ],
      answer: 0,
      explain:
        'Konflik berarti permintaan bertabrakan dengan data yang sudah ada. `RowNotFound` menjadi 404, pool habis menjadi 503.',
    },
    {
      q: 'Kenapa pool tidak perlu dibungkus `Arc<Mutex<_>>` untuk state axum?',
      options: [
        'Karena pool sudah aman dibagi dan mengatur antreannya sendiri',
        'Karena axum membuat pool baru untuk setiap permintaan',
        'Karena `Mutex` hanya bisa dipakai di luar kode async',
        'Karena pool hanya dibaca dan tidak pernah berubah',
      ],
      answer: 0,
      explain:
        'Membungkus dengan `Mutex` akan menyerialkan semua kueri dan membuang keuntungan pool.',
    },
    {
      q: 'Apa aturan penting tentang migrasi yang sudah dijalankan di lingkungan lain?',
      options: [
        'Jangan diedit lagi; tulis migrasi baru yang memperbaikinya',
        'Boleh diedit selama nama berkas dan nomornya tidak berubah',
        'Harus dihapus setelah berhasil supaya tidak dijalankan ulang',
        'Harus digabung ke migrasi pertama sebelum rilis berikutnya',
      ],
      answer: 0,
      explain:
        'Migrasi yang sudah tercatat di tabel migrasi tidak akan dijalankan ulang. Mengeditnya membuat environment berbeda punya skema berbeda tanpa jejak.',
    },
    {
      q: 'Apa yang dilakukan `#[sqlx::test]`?',
      options: [
        'Membuat database baru per test lengkap dengan migrasinya',
        'Menjalankan test di dalam transaksi pada database produksi',
        'Mengosongkan semua tabel sebelum test pertama dijalankan',
        'Mengganti database dengan tiruan yang hidup di memori proses',
      ],
      answer: 0,
      explain:
        'Tiap test mendapat database terisolasi, sehingga test tidak saling mengotori dan bisa berjalan paralel.',
    },
    {
      q: 'Mengapa transaksi sebaiknya tidak menunggu panggilan jaringan di dalamnya?',
      options: [
        'Karena kuncinya tertahan dan permintaan lain ikut menunggu',
        'Karena transaksi otomatis batal begitu ada `.await` selain kueri',
        'Karena hasil panggilan jaringan tidak bisa disimpan di dalam transaksi',
        'Karena database memutus koneksi yang membuka soket lain',
      ],
      answer: 0,
      explain:
        'Kunci yang ditahan terlalu lama memperlambat semua penulis dan bisa menghabiskan pool. Panggil layanan luar setelah commit.',
    },
  ],
}
