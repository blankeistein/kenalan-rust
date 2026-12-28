import type { Chapter } from './types'

export const chApiAuth: Chapter = {
  number: 22,
  slug: 'api-auth',
  title: 'API dengan Autentikasi',
  subtitle: 'Sandi di-hash, sesi dibuktikan token, dan rute dijaga ekstraktor: alur login yang tidak menyimpan rahasia di tempat salah.',
  summary:
    'Hash password dengan argon2, JWT dan masa berlakunya, ekstraktor penjaga rute, daftar/masuk, rotasi refresh token, CORS, rate limit, dan header keamanan.',
  minutes: 45,
  level: 'Veteran',
  goals: [
    'Menyimpan sandi sebagai hash argon2 dan memverifikasinya tanpa pernah menyimpannya mentah.',
    'Menerbitkan dan memvalidasi JWT dengan masa berlaku yang pendek.',
    'Menjaga rute memakai ekstraktor axum dan membedakan 401 dari 403.',
    'Merancang rotasi refresh token serta memasang CORS, rate limit, dan header keamanan.',
  ],
  blocks: [
    {
      kind: 'p',
      text: 'Gedung dengan kartu akses tidak menyimpan sidik jari semua karyawan di meja resepsionis. Resepsionis menyimpan **cap** yang cocok dengan sidik jari, dan kartu akses hanya menyatakan "orang ini sudah diverifikasi" untuk waktu tertentu. Autentikasi API bekerja sama: database menyimpan hash sandi, bukan sandinya; dan setiap permintaan membawa bukti singkat yang bisa diperiksa tanpa menghubungi database. Kesalahan paling mahal bukan pada algoritmanya, melainkan pada tempat menyimpan dan lama berlakunya.',
    },
    {
      kind: 'table',
      head: ['Kebutuhan', 'Alat'],
      rows: [
        ['Simpan sandi', '`argon2` (hash, bukan enkripsi)'],
        ['Bukti sesi singkat', 'JWT `HS256` atau `EdDSA`'],
        ['Masa berlaku', 'klaim `exp` + `Validation`'],
        ['Penjaga rute', '`FromRequestParts`'],
        ['Sesi panjang', 'refresh token acak, disimpan sebagai hash'],
        ['Akses dari browser', '`CorsLayer` dengan origin eksplisit'],
        ['Batas percobaan', '`tower_governor`'],
        ['Header keamanan', '`SetResponseHeaderLayer`'],
      ],
    },
    {
      kind: 'code',
      lang: 'toml',
      title: 'Cargo.toml',
      code: `[dependencies]
axum = "0.8"
tokio = { version = "1", features = ["macros", "rt-multi-thread"] }
serde = { version = "1", features = ["derive"] }
serde_json = "1"
jsonwebtoken = "9"
argon2 = "0.5"
tower-http = { version = "0.6", features = ["cors", "set-header"] }
tower_governor = "0.5"

[dev-dependencies]
reqwest = { version = "0.12", features = ["json"] }`,
    },
    { kind: 'h', text: 'Peta alur autentikasi' },
    {
      kind: 'ul',
      items: [
        '**Daftar**: terima sandi, hash dengan argon2, simpan hash + salt di database.',
        '**Masuk**: ambil hash berdasarkan nama, verifikasi sandi, terbitkan access token (15 menit) dan refresh token (30 hari).',
        '**Permintaan**: klien mengirim `Authorization: Bearer <access>`, server memvalidasi tanda tangan dan `exp`.',
        '**Access kedaluwarsa**: klien memanggil `/segarkan` dengan refresh token; server memutar refresh token dan menerbitkan access baru.',
        '**Keluar**: hapus refresh token; access token yang masih hidup akan kedaluwarsa sendiri dalam hitungan menit.',
      ],
    },
    {
      kind: 'callout',
      tone: 'warn',
      title: 'Hash bukan enkripsi',
      text: 'Enkripsi bisa dibalik; hash tidak. Sandi tidak boleh bisa dibaca siapa pun, termasuk admin. Yang kamu butuhkan hanya "apakah sandi ini cocok" — dan itu dijawab `verify_password`.',
    },
    { kind: 'h', text: 'Hash password dengan argon2' },
    {
      kind: 'p',
      text: 'Argon2 sengaja lambat dan memakan memori, sehingga menebak jutaan sandi menjadi mahal. Setiap hash memakai salt acak — dua pengguna dengan sandi sama tetap punya hash berbeda. Salt disimpan bersama hash di string yang sama, jadi tidak perlu kolom terpisah.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use argon2::password_hash::{
    rand_core::OsRng, PasswordHash, PasswordHasher, PasswordVerifier, SaltString,
};
use argon2::Argon2;

fn hash(sandi: &str) -> String {
    let garam = SaltString::generate(&mut OsRng);
    Argon2::default()
        .hash_password(sandi.as_bytes(), &garam)
        .expect("hash gagal")
        .to_string()
}

fn cocok(sandi: &str, tersimpan: &str) -> bool {
    match PasswordHash::new(tersimpan) {
        Ok(parsed) => Argon2::default()
            .verify_password(sandi.as_bytes(), &parsed)
            .is_ok(),
        Err(_) => false,
    }
}

fn main() {
    let simpan = hash("rahasia123");
    println!("{}", &simpan[..31]);
    println!("benar = {}", cocok("rahasia123", &simpan));
    println!("salah = {}", cocok("rahasia124", &simpan));
    println!("rusak = {}", cocok("rahasia123", "bukan-hash"));
}`,
      output: `$argon2id$v=19$m=19456,t=2,p=1$
benar = true
salah = false
rusak = false`,
    },
    {
      kind: 'p',
      text: '`m=19456,t=2,p=1` adalah memori (KiB), iterasi, dan paralelisme. Naikkan iterasi bila ingin lebih lambat; ukur di perangkat target — hash yang butuh 1 detik di laptop bisa butuh 3 detik di server kecil, dan itu langsung terasa di halaman masuk. Login yang gagal **tidak** boleh memberi tahu apakah namanya ada: selalu "nama atau sandi salah".',
    },
    { kind: 'h', text: 'JWT: klaim dan masa berlaku' },
    {
      kind: 'p',
      text: 'JWT terdiri dari tiga bagian dipisah titik: header, payload, dan tanda tangan. Payload hanya di-encode base64 — **bukan dienkripsi**, jadi siapa pun bisa membacanya. Yang mencegah pemalsuan adalah tanda tangan: tanpa kunci rahasia, klaim tidak bisa diubah tanpa tanda tangan lama tidak cocok.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use jsonwebtoken::{
    decode, encode, Algorithm, DecodingKey, EncodingKey, Header, Validation,
};
use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize)]
struct Klaim {
    sub: String,
    exp: usize,
    peran: String,
}

fn terbitkan(rahasia: &[u8], kadaluarsa: usize) -> String {
    let klaim = Klaim {
        sub: "42".to_string(),
        exp: kadaluarsa,
        peran: "admin".to_string(),
    };
    encode(
        &Header::new(Algorithm::HS256),
        &klaim,
        &EncodingKey::from_secret(rahasia),
    )
    .unwrap()
}

fn main() {
    let rahasia = b"rahasia-uji";
    let token = terbitkan(rahasia, 4102444800);
    println!("{}", &token[..24]);

    let mut validasi = Validation::new(Algorithm::HS256);
    validasi.validate_exp = true;

    let hasil = decode::<Klaim>(
        &token,
        &DecodingKey::from_secret(rahasia),
        &validasi,
    );
    println!("sub = {:?}", hasil.map(|d| d.claims.sub));

    let salah = decode::<Klaim>(
        &token,
        &DecodingKey::from_secret(b"kunci-lain"),
        &validasi,
    );
    println!("kunci salah = {}", salah.is_err());
}`,
      output: `eyJ0eXAiOiJKV1QiLCJhbGci
sub = Ok("42")
kunci salah = true`,
    },
    {
      kind: 'callout',
      tone: 'warn',
      title: 'exp adalah waktu Unix, bukan durasi',
      text: 'Klaim `exp` berisi detik sejak 1970, dalam UTC. Contoh di atas memakai `4102444800` (1 Januari 2100) hanya supaya selalu bisa dijalankan; token sungguhan cukup berlaku 15 menit. Hitung dengan `SystemTime::now().duration_since(UNIX_EPOCH)`. Kalau kamu menulis `chrono::Utc::now()` di server dengan jam salah beberapa menit, semua token akan ditolak — sinkronkan jam server (NTP) sejak awal.',
    },
    {
      kind: 'table',
      head: ['Klaim', 'Arti', 'Catatan'],
      rows: [
        ['`sub`', 'identitas subjek', 'id pengguna sebagai string'],
        ['`exp`', 'batas waktu', 'wajib, pendek (15 menit)'],
        ['`iat`', 'diterbitkan pada', 'membantu audit'],
        ['`aud`/`iss`', 'untuk siapa/dari siapa', 'wajib bila ada beberapa layanan'],
        ['`jti`', 'id token', 'untuk daftar cabut (revocation)'],
      ],
    },
    { kind: 'h', text: 'Ekstraktor penjaga rute' },
    {
      kind: 'p',
      text: 'Daripada memeriksa header di setiap handler, jadikan pengguna hasil ekstraksi. Ekstraktor yang gagal mengembalikan 401 sebelum handler berjalan; handler menerima `Pengguna` yang sudah pasti sah. Ini menghilangkan seluruh kelas bug "lupa memeriksa token di satu rute".',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use axum::{
    extract::FromRequestParts,
    http::{request::Parts, StatusCode},
    routing::get,
    Router,
};
use jsonwebtoken::{decode, DecodingKey, Validation, Algorithm};
use serde::{Deserialize, Serialize};

const RAHASIA: &[u8] = b"ganti-di-produksi";

#[derive(Serialize, Deserialize)]
struct Klaim {
    sub: String,
    exp: usize,
}

struct Pengguna {
    id: String,
}

impl<S> FromRequestParts<S> for Pengguna
where
    S: Send + Sync,
{
    type Rejection = (StatusCode, &'static str);

    async fn from_request_parts(parts: &mut Parts, _state: &S) -> Result<Self, Self::Rejection> {
        let token = parts
            .headers
            .get("authorization")
            .and_then(|v| v.to_str().ok())
            .and_then(|v| v.strip_prefix("Bearer "))
            .ok_or((StatusCode::UNAUTHORIZED, "token tidak ada"))?;

        let data = decode::<Klaim>(
            token,
            &DecodingKey::from_secret(RAHASIA),
            &Validation::new(Algorithm::HS256),
        )
        .map_err(|_| (StatusCode::UNAUTHORIZED, "token tidak sah"))?;

        Ok(Pengguna { id: data.claims.sub })
    }
}

async fn profil(pengguna: Pengguna) -> String {
    format!("halo, pengguna {}", pengguna.id)
}

fn app() -> Router {
    Router::new().route("/profil", get(profil))
}`,
    },
    {
      kind: 'p',
      text: 'Bentuk `(StatusCode, &str)` sebagai `Rejection` otomatis menjadi respons dengan status itu. Untuk produksi, buat tipe galat sendiri yang mengimplementasikan `IntoResponse` dan mencatat alasan sebenarnya ke log sambil mengirim pesan umum ke klien.',
    },
    { kind: 'h', text: 'Daftar, masuk, dan klaim akses' },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use std::time::{SystemTime, UNIX_EPOCH};

use axum::{extract::State, http::StatusCode, routing::post, Json, Router};
use jsonwebtoken::{encode, Algorithm, EncodingKey, Header};
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};

#[derive(Clone)]
struct App {
    rahasia: Vec<u8>,
    pengguna: std::sync::Arc<std::sync::Mutex<Vec<(String, String)>>>,
}

#[derive(Deserialize)]
struct Masuk {
    nama: String,
    sandi: String,
}

#[derive(Serialize, Deserialize)]
struct Klaim {
    sub: String,
    exp: usize,
}

fn sekarang() -> usize {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap()
        .as_secs() as usize
}

async fn masuk(State(app): State<App>, Json(m): Json<Masuk>) -> Result<Json<Value>, StatusCode> {
    let sandi_sah = {
        let daftar = app.pengguna.lock().unwrap();
        daftar
            .iter()
            .find(|(nama, _)| *nama == m.nama)
            .map(|(_, hash)| crate::cocok(&m.sandi, hash))
            .unwrap_or(false)
    };

    if !sandi_sah {
        return Err(StatusCode::UNAUTHORIZED);
    }

    let klaim = Klaim { sub: m.nama, exp: sekarang() + 900 };
    let token = encode(
        &Header::new(Algorithm::HS256),
        &klaim,
        &EncodingKey::from_secret(&app.rahasia),
    )
    .map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;

    Ok(Json(json!({ "token": token, "exp": klaim.exp })))
}

fn app() -> Router {
    Router::new().route("/masuk", post(masuk)).with_state(App {
        rahasia: b"ganti-di-produksi".to_vec(),
        pengguna: Default::default(),
    })
}`,
    },
    {
      kind: 'p',
      text: 'Contoh ini menyimpan pengguna di memori hanya agar dapat dijalankan tanpa database. Di aplikasi nyata, daftar pengguna ada di tabel `pengguna` dengan kolom `sandi_hash`, dan `simpan()` memakai `sqlx` dari bab [[bab:database-sqlx]]. Yang tidak boleh berubah: sandi mentah tidak pernah ditulis ke mana pun, dan pesan gagal tidak membocorkan apakah nama pengguna ada.',
    },
    { kind: 'h', text: 'Refresh token dan rotasi' },
    {
      kind: 'p',
      text: 'Access token pendek membuat pencurian token kurang berbahaya. Namun pengguna tidak boleh diminta masuk setiap 15 menit, jadi ada refresh token berumur panjang. Refresh token **bukan** JWT: cukup string acak 32 byte, disimpan di database sebagai hash. Kalau database bocor, token aslinya tidak bisa dipakai.',
    },
    {
      kind: 'table',
      head: ['Langkah', 'Yang terjadi', 'Kalau gagal'],
      rows: [
        ['1. Klien kirim refresh lama', 'server cari hash-nya di tabel sesi', '401, klien harus masuk lagi'],
        ['2. Cocok dan belum dipakai', 'terbitkan access baru + refresh baru', '—'],
        ['3. Refresh lama ditandai dipakai', 'simpan hash refresh baru', 'commit gagal → ulangi'],
        ['4. Refresh lama dipakai lagi', 'indikasi token dicuri', 'cabut seluruh keluarga sesi'],
      ],
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs (potongan)',
      code: `use rand::RngCore;

fn token_acak() -> String {
    let mut buf = [0u8; 32];
    rand::thread_rng().fill_bytes(&mut buf);
    buf.iter().map(|b| format!("{b:02x}")).collect()
}

// Tabel sesi menyimpan hash token, bukan token aslinya.
// CREATE TABLE sesi (
//     id INTEGER PRIMARY KEY,
//     pengguna_id INTEGER NOT NULL,
//     token_hash TEXT NOT NULL,
//     keluarga TEXT NOT NULL,
//     dipakai INTEGER NOT NULL DEFAULT 0,
//     kedaluwarsa TEXT NOT NULL
// );

async fn segarkan(db: &Db, token: &str) -> Result<(String, String), &'static str> {
    let hash = sha256_hex(token);
    let sesi = db.cari_sesi(&hash).ok_or("token tidak dikenal")?;

    if sesi.dipakai {
        db.cabut_keluarga(&sesi.keluarga);
        return Err("token dipakai ulang, semua sesi dicabut");
    }

    db.tandai_dipakai(sesi.id);
    let baru = token_acak();
    db.simpan_sesi(sesi.pengguna_id, &sha256_hex(&baru), &sesi.keluarga);
    Ok((terbitkan_access(sesi.pengguna_id), baru))
}`,
    },
    {
      kind: 'p',
      text: 'Deteksi pemakaian ulang inilah nilai utama rotasi. Penyerang yang mencuri refresh token dan memakainya lebih dulu akan membuat pengguna asli gagal, dan sebaliknya — salah satu dari mereka memicu pencabutan seluruh keluarga sesi.',
    },
    { kind: 'h', text: 'CORS, rate limit, dan header keamanan' },
    {
      kind: 'p',
      text: 'CORS adalah aturan browser tentang siapa yang boleh membaca respons. `Access-Control-Allow-Origin: *` tidak boleh dipakai bersama kredensial — browser menolaknya, dan bila dipaksa, artinya situs mana pun bisa membaca respons. Sebutkan origin secara eksplisit.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs (potongan)',
      code: `use std::sync::Arc;

use axum::{
    http::{header, HeaderValue, Method},
    Router,
};
use tower_governor::{governor::GovernorConfigBuilder, GovernorLayer};
use tower_http::{
    cors::{AllowOrigin, CorsLayer},
    set_header::SetResponseHeaderLayer,
};

fn pasang(app: Router) -> Router {
    let cors = CorsLayer::new()
        .allow_origin(AllowOrigin::list([
            "https://app.contoh.id".parse().unwrap(),
        ]))
        .allow_methods([Method::GET, Method::POST])
        .allow_headers([header::AUTHORIZATION, header::CONTENT_TYPE]);

    let batas = Arc::new(
        GovernorConfigBuilder::default()
            .per_second(2)
            .burst_size(5)
            .finish()
            .unwrap(),
    );

    app.layer(GovernorLayer { config: batas })
        .layer(cors)
        .layer(SetResponseHeaderLayer::overriding(
            header::X_CONTENT_TYPE_OPTIONS,
            HeaderValue::from_static("nosniff"),
        ))
        .layer(SetResponseHeaderLayer::overriding(
            header::STRICT_TRANSPORT_SECURITY,
            HeaderValue::from_static("max-age=31536000; includeSubDomains"),
        ))
}`,
    },
    {
      kind: 'ul',
      items: [
        'Rate limit di `/masuk` dan `/segarkan` — dua endpoint itu yang diserang dengan percobaan berulang. Batasi per IP, dan beri batas lebih longgar untuk endpoint baca.',
        '`Strict-Transport-Security` hanya berguna lewat HTTPS. Jangan set sebelum yakin semua trafik TLS, karena browser akan menolak HTTP untuk domain itu selama `max-age`.',
        'Jangan simpan access token di `localStorage` bila ada XSS: gunakan cookie `HttpOnly; Secure; SameSite=Lax` untuk refresh, dan access token di memori.',
        'Query token di URL (`?token=...`) muncul di log akses dan riwayat browser. Selalu kirim lewat header `Authorization`.',
      ],
    },
    {
      kind: 'exercise',
      title: 'Latihan 1 — Penjaga peran admin',
      prompt:
        'Buat ekstraktor `Admin { id: String }` yang hanya menerima token dengan klaim `peran = "admin"`. Token tanpa peran itu harus mendapat 403 Forbidden, sedangkan token tidak sah tetap 401 Unauthorized. Tambahkan rute `GET /admin/ringkasan` yang memakainya.',
      lang: 'rust',
      solution: `use axum::{
    extract::FromRequestParts,
    http::{request::Parts, StatusCode},
    routing::get,
    Router,
};
use jsonwebtoken::{decode, Algorithm, DecodingKey, Validation};
use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize)]
struct Klaim {
    sub: String,
    exp: usize,
    peran: String,
}

const RAHASIA: &[u8] = b"ganti-di-produksi";

struct Admin {
    id: String,
}

impl<S> FromRequestParts<S> for Admin
where
    S: Send + Sync,
{
    type Rejection = (StatusCode, &'static str);

    async fn from_request_parts(parts: &mut Parts, _state: &S) -> Result<Self, Self::Rejection> {
        let token = parts
            .headers
            .get("authorization")
            .and_then(|v| v.to_str().ok())
            .and_then(|v| v.strip_prefix("Bearer "))
            .ok_or((StatusCode::UNAUTHORIZED, "token tidak ada"))?;

        let data = decode::<Klaim>(
            token,
            &DecodingKey::from_secret(RAHASIA),
            &Validation::new(Algorithm::HS256),
        )
        .map_err(|_| (StatusCode::UNAUTHORIZED, "token tidak sah"))?;

        if data.claims.peran != "admin" {
            return Err((StatusCode::FORBIDDEN, "butuh peran admin"));
        }

        Ok(Admin { id: data.claims.sub })
    }
}

async fn ringkasan(admin: Admin) -> String {
    format!("ringkasan untuk admin {}", admin.id)
}

fn app() -> Router {
    Router::new().route("/admin/ringkasan", get(ringkasan))
}`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 2 — Rotasi refresh token',
      prompt:
        'Lengkapi `segarkan` sehingga: token yang tidak dikenal memberi `Err("token tidak dikenal")`, token yang sudah dipakai mencabut seluruh keluarga dan memberi galat, dan token yang sah menghasilkan pasangan access + refresh baru. Uji tiga jalur dengan tabel sesi di memori.',
      lang: 'rust',
      solution: `use std::collections::HashMap;

#[derive(Clone)]
struct Sesi {
    pengguna: u64,
    keluarga: String,
    dipakai: bool,
}

struct Db {
    sesi: HashMap<String, Sesi>,
}

impl Db {
    fn baru() -> Self {
        Self { sesi: HashMap::new() }
    }

    fn simpan(&mut self, hash: &str, pengguna: u64, keluarga: &str) {
        self.sesi.insert(
            hash.to_string(),
            Sesi { pengguna, keluarga: keluarga.to_string(), dipakai: false },
        );
    }

    fn cabut_keluarga(&mut self, keluarga: &str) {
        self.sesi.retain(|_, s| s.keluarga != keluarga);
    }

    fn segarkan(&mut self, hash: &str, token_baru: &str) -> Result<u64, &'static str> {
        let sesi = self.sesi.get(hash).cloned().ok_or("token tidak dikenal")?;
        if sesi.dipakai {
            self.cabut_keluarga(&sesi.keluarga);
            return Err("token dipakai ulang, semua sesi dicabut");
        }
        if let Some(lama) = self.sesi.get_mut(hash) {
            lama.dipakai = true;
        }
        self.simpan(token_baru, sesi.pengguna, &sesi.keluarga);
        Ok(sesi.pengguna)
    }
}

fn main() {
    let mut db = Db::baru();
    db.simpan("hash-a", 42, "keluarga-1");

    println!("{:?}", db.segarkan("hash-a", "hash-b"));
    println!("{:?}", db.segarkan("hash-b", "hash-c"));
    println!("{:?}", db.segarkan("hash-a", "hash-d"));
    println!("sesi tersisa = {}", db.sesi.len());
}`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 3 — Uji alur login',
      prompt:
        'Tulis uji integrasi yang menjalankan router di port acak, lalu: (1) masuk dengan sandi benar mendapat 200 dan token, (2) `GET /profil` dengan token itu 200, (3) `GET /profil` tanpa token 401, (4) `GET /profil` dengan token palsu 401. Pakai `reqwest::Client` dan `tokio::net::TcpListener` dengan alamat `127.0.0.1:0`.',
      lang: 'rust',
      solution: `#[tokio::test]
async fn alur_login_lengkap() {
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let alamat = listener.local_addr().unwrap();
    tokio::spawn(async move {
        axum::serve(listener, crate::app()).await.unwrap();
    });

    let klien = reqwest::Client::new();
    let dasar = format!("http://{alamat}");

    let r = klien
        .post(format!("{dasar}/masuk"))
        .json(&serde_json::json!({ "nama": "budi", "sandi": "rahasia123" }))
        .send()
        .await
        .unwrap();
    assert_eq!(r.status().as_u16(), 200);

    let body: serde_json::Value = r.json().await.unwrap();
    let token = body["token"].as_str().unwrap().to_string();

    let r = klien
        .get(format!("{dasar}/profil"))
        .bearer_auth(&token)
        .send()
        .await
        .unwrap();
    assert_eq!(r.status().as_u16(), 200);

    let r = klien.get(format!("{dasar}/profil")).send().await.unwrap();
    assert_eq!(r.status().as_u16(), 401);

    let r = klien
        .get(format!("{dasar}/profil"))
        .bearer_auth("token.palsu.ini")
        .send()
        .await
        .unwrap();
    assert_eq!(r.status().as_u16(), 401);
}`,
    },
  ],
  quiz: [
    {
      q: 'Kenapa sandi disimpan sebagai hash, bukan enkripsi?',
      options: [
        'Karena hash tidak bisa dibalik, jadi sandi asli tetap aman walau database bocor',
        'Karena hash lebih pendek sehingga hemat ruang di database',
        'Karena hash bisa dikembalikan ke sandi asli saat pengguna lupa',
        'Karena enkripsi membutuhkan salt, sedangkan hash tidak',
      ],
      answer: 0,
      explain:
        'Server hanya perlu memeriksa kecocokan. Hash satu arah memastikan kebocoran database tidak langsung membocorkan sandi.',
    },
    {
      q: 'Apa fungsi salt pada hash sandi?',
      options: [
        'Membuat sandi yang sama menghasilkan hash berbeda untuk tiap pengguna',
        'Menyembunyikan panjang sandi dari orang yang membaca database',
        'Membuat verifikasi lebih cepat saat penggunanya banyak',
        'Menjadi kunci rahasia untuk membuka hash saat pengguna masuk',
      ],
      answer: 0,
      explain:
        'Salt acak per pengguna membuat penyerang tidak bisa memakai satu tabel hash untuk banyak akun sekaligus.',
    },
    {
      q: 'Apa yang dijamin tanda tangan JWT?',
      options: [
        'Isinya tidak diubah sejak diterbitkan',
        'Isi token tidak bisa dibaca oleh orang lain',
        'Token hanya bisa dipakai dari perangkat yang sama',
        'Token belum dicabut oleh server sejak diterbitkan',
      ],
      answer: 0,
      explain:
        'Payload JWT hanya base64 dan bisa dibaca siapa pun. Tanda tangan mencegah perubahan klaim tanpa kunci rahasia.',
    },
    {
      q: 'Apa isi klaim `exp`?',
      options: [
        'Waktu kedaluwarsa dalam detik Unix',
        'Lama berlakunya token dalam detik sejak dibuat',
        'Waktu token diterbitkan, dalam milidetik',
        'Tanggal kedaluwarsa dalam zona waktu server',
      ],
      answer: 0,
      explain:
        '`exp` adalah titik waktu, bukan durasi. Jam server yang meleset membuat token sah ditolak atau token busuk diterima.',
    },
    {
      q: 'Status apa yang tepat untuk token sah tetapi perannya kurang?',
      options: ['403 Forbidden', '401 Unauthorized', '404 Not Found', '429 Too Many Requests'],
      answer: 0,
      explain:
        '401 berarti identitas belum terbukti; 403 berarti identitas sah tetapi tidak berhak. Membedakannya membantu klien menangani dengan benar.',
    },
    {
      q: 'Kenapa access token sebaiknya berumur pendek?',
      options: [
        'Karena token yang dicuri hanya berguna sebentar dan sulit dicabut lebih awal',
        'Karena token yang panjang umurnya lebih mudah ditebak',
        'Karena JWT membatasi masa berlaku maksimal satu jam',
        'Karena server harus menyimpan setiap token yang masih aktif',
      ],
      answer: 0,
      explain:
        'JWT yang sudah terbit tidak bisa dicabut tanpa daftar tambahan. Umur pendek membatasi kerusakan bila token bocor.',
    },
    {
      q: 'Kenapa refresh token disimpan sebagai hash di database?',
      options: [
        'Agar kebocoran database tidak membocorkan token yang bisa dipakai',
        'Agar token bisa diperiksa tanpa membuka koneksi ke database',
        'Agar server bisa mengembalikan token asli saat klien kehilangannya',
        'Agar token yang sama bisa dipakai di beberapa layanan',
      ],
      answer: 0,
      explain:
        'Server hanya perlu mencocokkan hash. Token asli hanya dipegang klien, jadi bocornya tabel sesi tidak langsung bisa dipakai.',
    },
    {
      q: 'Apa tanda bahwa refresh token dicuri dan dipakai ulang?',
      options: [
        'Refresh token yang sudah dipakai muncul lagi',
        'Access token yang kedaluwarsa dikirim ke endpoint biasa',
        'Dua permintaan masuk datang dari alamat IP yang berbeda',
        'Pengguna meminta refresh sebelum access token-nya habis',
      ],
      answer: 0,
      explain:
        'Rotasi membuat setiap refresh token sekali pakai. Pemakaian kedua menandakan ada dua pihak memegang token yang sama, jadi seluruh keluarga sesi dicabut.',
    },
    {
      q: 'Kenapa `Access-Control-Allow-Origin: *` tidak boleh dipakai bersama kredensial?',
      options: [
        'Karena browser menolaknya, demi mencegah situs lain membaca respons',
        'Karena wildcard hanya berlaku untuk permintaan `GET`',
        'Karena server akan menolak semua cookie dari browser',
        'Karena browser mengabaikan CORS kalau ada kredensial',
      ],
      answer: 0,
      explain:
        'Dengan kredensial, origin harus disebut eksplisit. Wildcard akan membuka data pengguna ke situs mana pun yang membuka sesi.',
    },
    {
      q: 'Endpoint mana yang paling perlu dibatasi rate limit-nya?',
      options: [
        '`/masuk`, karena menjadi sasaran percobaan tebak sandi berulang kali',
        '`/sehat`, karena dipanggil terus oleh sistem pemantauan',
        '`/profil`, karena memuat data pribadi pengguna yang sudah masuk',
        'Halaman dokumentasi, karena bisa dibuka tanpa autentikasi',
      ],
      answer: 0,
      explain:
        'Login adalah target tebak sandi dan penyalahgunaan refresh. Batas per IP di sana menghambat percobaan massal tanpa mengganggu pembacaan biasa.',
    },
  ],
}
