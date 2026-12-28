import type { Chapter } from './types'

export const chRegexWaktu: Chapter = {
  number: 23,
  slug: 'regex-waktu',
  title: 'Regex, Waktu, dan Teks Nyata',
  subtitle: 'Membaca baris log yang berantakan dengan regex, lalu mengolah waktunya dengan chrono tanpa tersandung zona waktu.',
  summary:
    'Pola regex dengan grup bernama, parse baris log, chrono untuk tanggal dan durasi, UTC versus zona lokal, pengurutan berdasarkan waktu, dan jebakan unicode.',
  minutes: 28,
  level: 'Menengah',
  goals: [
    'Menulis pola `regex` dengan grup bernama dan mengambil hasilnya lewat `captures`.',
    'Mengompilasi pola sekali dan memakainya untuk banyak baris.',
    'Membuat, memformat, dan mem-parse tanggal serta durasi dengan `chrono`.',
    'Menyimpan waktu sebagai UTC lalu menampilkannya di zona yang diminta.',
  ],
  blocks: [
    {
      kind: 'p',
      text: 'Petugas arsip menerima tumpukan struk dengan tulisan tangan berbeda-beda, lalu menyalin nomor, tanggal, dan jumlah ke buku besar. Sebelum bisa dihitung, data harus **dibaca dulu**. Log, berkas CSV, dan keluaran alat lama adalah struk itu: teks bebas yang polanya berulang. Regex adalah pisau bedah untuk memotongnya, dan `chrono` adalah buku besar untuk waktunya — lengkap dengan aturan bahwa "jam 8" hanya berarti sesuatu bila kamu tahu zona waktunya.',
    },
    {
      kind: 'table',
      head: ['Kebutuhan', 'Alat'],
      rows: [
        ['Pola teks', '`regex::Regex`'],
        ['Ambil bagian pola', 'grup bernama `(?P<nama>...)` + `captures`'],
        ['Pola dipakai berkali-kali', 'kompilasi sekali, simpan di variabel'],
        ['Tanggal dan jam', '`chrono::NaiveDate`, `DateTime<Utc>`'],
        ['Selisih waktu', '`chrono::Duration`'],
        ['Format tampilan', '`.format("%Y-%m-%d %H:%M")`'],
        ['Zona waktu pengguna', '`chrono-tz` + `with_timezone`'],
      ],
    },
    {
      kind: 'code',
      lang: 'toml',
      title: 'Cargo.toml',
      code: `[package]
name = "analisis-log"
version = "0.1.0"
edition = "2024"

[dependencies]
regex = "1"
chrono = { version = "0.4", features = ["serde"] }
chrono-tz = "0.10"`,
    },
    { kind: 'h', text: 'Pola dasar dengan crate regex' },
    {
      kind: 'p',
      text: 'Tiga hal yang perlu dihafal: `\\d` angka, `\\s` spasi putih, `+` satu atau lebih, dan `^`/`$` jangkar awal/akhir baris. `Regex::new` **mengompilasi** pola dan bisa mahal, jadi ia dipanggil sekali di luar loop. Bila gagal, itu kesalahan programmer — `unwrap()` atau `expect()` beralasan wajar di sana.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use regex::Regex;

fn main() {
    let tanggal = Regex::new(r"^(\\d{4})-(\\d{2})-(\\d{2})$").unwrap();
    println!("cocok = {}", tanggal.is_match("2026-12-14"));
    println!("cocok = {}", tanggal.is_match("14-12-2026"));

    let error = Regex::new(r"(?m)^ERROR").unwrap();
    let isi = "ERROR db down\\nINFO mulai\\nERROR cache penuh";
    println!("error = {}", error.find_iter(isi).count());
    println!("pertama = {}", error.find(isi).map(|m| m.start()).unwrap_or(0));
}`,
      output: `cocok = true
cocok = false
error = 2
pertama = 0`,
    },
    {
      kind: 'callout',
      tone: 'warn',
      title: 'Jangan mengompilasi pola di dalam loop',
      text: '`Regex::new` di dalam loop mengulang kompilasi untuk setiap baris dan bisa menjadi lambat. Simpan di variabel atau di `OnceLock`/`LazyLock` untuk pola statis. Bila pola benar-benar bergantung pada input pengguna, tetap kompilasi sekali per permintaan, bukan sekali per baris.',
    },
    { kind: 'h', text: 'Named group untuk memecah baris log' },
    {
      kind: 'p',
      text: 'Grup tanpa nama diakses lewat nomor (`&k[1]`), dan nomor berubah setiap kali pola diedit. Grup bernama `(?P<nama>...)` membuat kode jauh lebih tahan perubahan. Mode `(?x)` mengabaikan spasi dan membolehkan komentar di dalam pola — sangat membantu saat pola sudah panjang.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use regex::Regex;

fn main() {
    let baris = "2026-12-14T08:31:05Z WARN db lambat 1832ms";
    let pola = Regex::new(
        r"(?x)
        ^(?P<waktu>\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}Z)
        \\s+(?P<level>TRACE|DEBUG|INFO|WARN|ERROR)
        \\s+(?P<pesan>.+)$",
    )
    .unwrap();

    let k = pola.captures(baris).expect("baris tidak cocok");
    println!("waktu = {}", &k["waktu"]);
    println!("level = {}", &k["level"]);
    println!("pesan = {}", &k["pesan"]);

    let rusak = pola.captures("2026-12-14 08:31:05 Z WARN db lambat");
    println!("rusak cocok = {}", rusak.is_some());
}`,
      output: `waktu = 2026-12-14T08:31:05Z
level = WARN
pesan = db lambat 1832ms
rusak cocok = false`,
    },
    {
      kind: 'p',
      text: 'Baris kedua tidak cocok karena tidak ada `T` dan `Z` yang dituntut pola. Perhatikan juga `expect`: baris yang tidak cocok adalah galat data, bukan bug — di program sungguhan kamu memilih apakah melewatinya (`if let Some(k)`) atau menggagalkan seluruh proses.',
    },
    { kind: 'h', text: 'chrono: tanggal, durasi, dan format' },
    {
      kind: 'p',
      text: '`NaiveDate` adalah tanggal tanpa zona: cocok untuk tanggal lahir atau tanggal jatuh tempo. `DateTime<Utc>` adalah titik waktu yang pasti. `Duration` menyatakan selisih. Perhatikan bahwa `NaiveDate` + `Duration::days(30)` melintasi bulan dengan benar karena kalender dikerjakan oleh library, bukan oleh aritmetika manual.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use chrono::{Duration, NaiveDate, TimeZone, Utc};

fn main() {
    let mulai = NaiveDate::from_ymd_opt(2026, 12, 1).unwrap();
    let akhir = mulai + Duration::days(30);
    println!("akhir   = {akhir}");
    println!("selisih = {}", (akhir - mulai).num_days());

    let t = Utc.with_ymd_and_hms(2026, 12, 14, 8, 30, 0).unwrap();
    println!("iso     = {}", t.format("%Y-%m-%d %H:%M:%S %:z"));
    println!("epoch   = {}", t.timestamp());

    let parse = NaiveDate::parse_from_str("14/12/2026", "%d/%m/%Y").unwrap();
    println!("parse   = {parse}");
    println!("salah   = {:?}", NaiveDate::parse_from_str("2026-13-01", "%Y-%m-%d"));
}`,
      output: `akhir   = 2026-12-31
selisih = 30
iso     = 2026-12-14 08:30:00 +00:00
epoch   = 1797237000
parse   = 2026-12-14
salah   = Err(ParseError(OutOfRange))`,
    },
    {
      kind: 'table',
      head: ['Specifier', 'Arti', 'Contoh'],
      rows: [
        ['`%Y-%m-%d`', 'tahun-bulan-hari', '2026-12-14'],
        ['`%H:%M:%S`', 'jam 24-an', '08:31:05'],
        ['`%:z`', 'offset dengan titik dua', '+07:00'],
        ['`%s`', 'epoch detik', '1797237000'],
        ['`%A`', 'nama hari', 'Monday'],
      ],
    },
    { kind: 'h', text: 'UTC dan zona waktu' },
    {
      kind: 'p',
      text: 'Aturan yang mencegah sebagian besar bug waktu: **simpan dan hitung dalam UTC, tampilkan di zona pengguna**. Waktu lokal bisa melompat saat DST, bahkan mundur satu jam; UTC tidak pernah melompat. `chrono-tz` menyediakan zona bernama seperti `Asia/Jakarta` yang tahu offset dan aturan DST-nya.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use chrono::{Offset, TimeZone, Utc};
use chrono_tz::Asia::Jakarta;

fn main() {
    let t = Utc.with_ymd_and_hms(2026, 12, 14, 8, 30, 0).unwrap();
    let lokal = t.with_timezone(&Jakarta);

    println!("utc     = {}", t.format("%H:%M %Z"));
    println!("jakarta = {}", lokal.format("%H:%M %Z"));
    println!("selisih = {}", lokal.offset().fix().local_minus_utc() / 3600);
    println!("kembali = {}", lokal.with_timezone(&Utc).format("%H:%M"));
}`,
      output: `utc     = 08:30 UTC
jakarta = 15:30 WIB
selisih = 7
kembali = 08:30`,
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Jangan menyimpan waktu lokal sebagai teks',
      text: 'Menyimpan `"2026-12-14 08:30"` tanpa zona membuat data itu ambigu selamanya. Simpan `TIMESTAMPTZ` di Postgres, `INTEGER` epoch, atau string ISO 8601 berakhiran `Z`. Format untuk manusia dibuat saat menampilkan, bukan saat menyimpan.',
    },
    { kind: 'h', text: 'Menyaring dan mengurutkan berdasarkan waktu' },
    {
      kind: 'p',
      text: 'Karena `DateTime<Utc>` mengimplementasikan `Ord`, menyortir berdasarkan waktu cukup satu baris. `windows(2)` memberi pasangan berurutan, cara termudah menghitung jeda antar kejadian — berguna untuk mencari proses yang menggantung.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use chrono::{DateTime, Utc};

fn main() {
    let catatan = [
        "2026-12-14T09:15:00Z deploy selesai",
        "2026-12-14T08:02:00Z build mulai",
        "2026-12-14T08:47:00Z uji lulus",
    ];

    let mut data: Vec<(DateTime<Utc>, &str)> = catatan
        .iter()
        .map(|b| {
            let (waktu, pesan) = b.split_once(' ').unwrap();
            (waktu.parse::<DateTime<Utc>>().unwrap(), pesan)
        })
        .collect();

    data.sort_by_key(|(w, _)| *w);

    for (w, pesan) in &data {
        println!("{} {pesan}", w.format("%H:%M"));
    }

    for pasangan in data.windows(2) {
        let jeda = pasangan[1].0 - pasangan[0].0;
        println!("jeda {} menit", jeda.num_minutes());
    }
}`,
      output: `08:02 build mulai
08:47 uji lulus
09:15 deploy selesai
jeda 45 menit
jeda 28 menit`,
    },
    {
      kind: 'p',
      text: 'Pola yang sama dipakai untuk menyaring rentang: `data.retain(|(w, _)| *w >= mulai && *w < selesai)`. Selalu bandingkan dalam tipe yang sama — mencampur `NaiveDateTime` dan `DateTime<Utc>` membuat perbandingan tidak bisa dikompilasi, dan memang seharusnya begitu.',
    },
    { kind: 'h', text: 'Jebakan teks nyata' },
    {
      kind: 'ul',
      items: [
        '`find_iter` mengembalikan posisi **byte**, bukan posisi huruf. Untuk teks beraksen, pakai `find_iter` hanya untuk pencocokan atau potong lewat `&teks[m.start()..m.end()]` yang memang di batas byte pola.',
        '`\\w` di crate `regex` sadar unicode, sehingga `"é"` cocok. Kalau kamu memang hanya ingin ASCII, tulis `(?-u:\\w)` atau pakai kelas eksplisit `[A-Za-z0-9_]`.',
        'Crate `regex` sengaja tidak mendukung lookaround dan backreference agar selalu berjalan linear. Kalau benar-benar butuh, pakai `fancy-regex` dan sadari risikonya.',
        'Selalu tangani baris yang tidak cocok. Satu baris rusak di antara sejuta baris tidak boleh membuat seluruh proses berhenti tanpa jejak.',
      ],
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use regex::Regex;

fn main() {
    let pola = Regex::new(r"(?P<kode>E\\d{3})").unwrap();
    let baris = "gagal E404 lalu E500 lalu É999";

    for k in pola.captures_iter(baris) {
        println!("{} di byte {}", &k["kode"], k.get(0).unwrap().start());
    }

    let unicode = Regex::new(r"^\\w+$").unwrap();
    println!("É999 cocok = {}", unicode.is_match("É999"));
    println!("ascii saja = {}", Regex::new(r"^[A-Za-z0-9_]+$").unwrap().is_match("É999"));
}`,
      output: `E404 di byte 6
E500 di byte 16
É999 cocok = true
ascii saja = false`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 1 — Rapikan format tanggal log',
      prompt:
        'Ubahlah setiap kemunculan tanggal `DD/MM/YYYY` di sebuah teks menjadi `YYYY-MM-DD` memakai `replace_all` dan grup bernama. Uji dengan `"rilis 14/12/2026, cadangan 01/01/2027"`.',
      lang: 'rust',
      solution: `use regex::Regex;

fn main() {
    let pola = Regex::new(r"(?P<hari>\\d{2})/(?P<bulan>\\d{2})/(?P<tahun>\\d{4})").unwrap();
    let teks = "rilis 14/12/2026, cadangan 01/01/2027";

    let hasil = pola.replace_all(teks, "\${tahun}-\${bulan}-\${hari}");
    println!("{hasil}");
}`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 2 — Parse durasi gaya "1h30m"',
      prompt:
        'Buat fungsi `durasi(teks: &str) -> Option<chrono::Duration>` yang membaca bentuk seperti `"1h30m"`, `"45m"`, atau `"30s"`. Kembalikan `None` bila tidak ada satu pun bagian yang cocok. Cetak hasilnya dalam menit dan detik.',
      lang: 'rust',
      solution: `use chrono::Duration;
use regex::Regex;

fn durasi(teks: &str) -> Option<Duration> {
    let pola = Regex::new(r"^(?:(?P<jam>\\d+)h)?(?:(?P<menit>\\d+)m)?(?:(?P<detik>\\d+)s)?$").unwrap();
    let k = pola.captures(teks)?;
    if k.get(0).map(|m| m.as_str().is_empty()).unwrap_or(true) {
        return None;
    }
    let ambil = |nama: &str| -> i64 {
        k.name(nama)
            .and_then(|m| m.as_str().parse().ok())
            .unwrap_or(0)
    };
    Some(
        Duration::hours(ambil("jam"))
            + Duration::minutes(ambil("menit"))
            + Duration::seconds(ambil("detik")),
    )
}

fn main() {
    println!("{:?}", durasi("1h30m").map(|d| d.num_minutes()));
    println!("{:?}", durasi("45m").map(|d| d.num_minutes()));
    println!("{:?}", durasi("30s").map(|d| d.num_seconds()));
    println!("{:?}", durasi("x").map(|d| d.num_minutes()));
}`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 3 — Cari jeda panjang',
      prompt:
        'Diberi daftar stempel waktu ISO 8601 seperti pada materi, cetak setiap pasangan berurutan yang jedanya lebih dari 20 menit, lengkap dengan waktu kedua kejadian. Urutkan dulu datanya.',
      lang: 'rust',
      solution: `use chrono::{DateTime, Duration, Utc};

fn main() {
    let catatan = [
        "2026-12-14T09:15:00Z deploy selesai",
        "2026-12-14T08:02:00Z build mulai",
        "2026-12-14T08:47:00Z uji lulus",
        "2026-12-14T09:40:00Z bersih-bersih",
    ];

    let mut data: Vec<(DateTime<Utc>, &str)> = catatan
        .iter()
        .map(|b| {
            let (waktu, pesan) = b.split_once(' ').unwrap();
            (waktu.parse().unwrap(), pesan)
        })
        .collect();
    data.sort_by_key(|(w, _)| *w);

    let batas = Duration::minutes(20);
    for pasangan in data.windows(2) {
        let jeda = pasangan[1].0 - pasangan[0].0;
        if jeda > batas {
            println!(
                "{} -> {} : {} menit",
                pasangan[0].0.format("%H:%M"),
                pasangan[1].0.format("%H:%M"),
                jeda.num_minutes()
            );
        }
    }
}`,
    },
  ],
  quiz: [
    {
      q: 'Kenapa `Regex::new` sebaiknya dipanggil di luar loop?',
      options: [
        'Karena mengompilasi pola itu mahal, padahal hasilnya bisa dipakai ulang',
        'Karena `Regex` hanya bisa mencocokkan satu teks selama hidupnya',
        'Karena pola yang sama tidak boleh dikompilasi dua kali',
        'Karena `Regex::new` menyimpan posisi pencocokan terakhir',
      ],
      answer: 0,
      explain:
        'Kompilasi pola membangun mesin pencocokan. Satu kompilasi lalu banyak pencocokan jauh lebih cepat daripada sebaliknya.',
    },
    {
      q: 'Bagaimana menulis grup bernama pada crate `regex`?',
      options: [
        '`(?P<nama>...)`',
        '`(?:nama...)`',
        '`(?#nama...)`',
        '`[nama:...]`',
      ],
      answer: 0,
      explain:
        'Sintaks `(?P<nama>...)` adalah bentuk yang didukung crate `regex`. Hasilnya diambil lewat `k["nama"]` atau `k.name("nama")`.',
    },
    {
      q: 'Apa beda `NaiveDate` dan `DateTime<Utc>`?',
      options: [
        '`NaiveDate` hanya tanggal; `DateTime<Utc>` titik waktu yang pasti',
        '`NaiveDate` memakai zona waktu lokal, `DateTime<Utc>` memakai UTC',
        '`NaiveDate` untuk masa lalu, `DateTime<Utc>` untuk waktu sekarang',
        '`NaiveDate` tidak memeriksa tanggalnya, `DateTime<Utc>` memeriksa',
      ],
      answer: 0,
      explain:
        'Tanpa zona, sebuah jam tidak menunjuk satu titik waktu. `DateTime<Utc>` selalu menunjuk satu detik tertentu sejak epoch.',
    },
    {
      q: 'Cara mem-parse `"14/12/2026"` menjadi tanggal?',
      options: [
        '`NaiveDate::parse_from_str("14/12/2026", "%d/%m/%Y")`',
        '`"14/12/2026".parse::<NaiveDate>()`, formatnya dideteksi otomatis',
        '`NaiveDate::parse_from_str("14/12/2026", "DD/MM/YYYY")`',
        '`NaiveDate::from_ymd_opt("14", "12", "2026").unwrap()`',
      ],
      answer: 0,
      explain:
        'Format harus disebut karena urutan hari dan bulan berbeda antar negara. `parse_from_str` memakai specifier `chrono`.',
    },
    {
      q: 'Bagaimana waktu sebaiknya disimpan di database?',
      options: [
        'Sebagai UTC, misalnya ISO 8601 berakhiran `Z`',
        'Sebagai waktu lokal server, tanpa keterangan zona',
        'Sebagai waktu lokal pengguna, disertai nama kotanya',
        'Sebagai teks berformat `14 Desember 2026, 08.30`',
      ],
      answer: 0,
      explain:
        'UTC tidak melompat saat DST dan tidak ambigu. Konversi ke zona pengguna dilakukan saat menampilkan.',
    },
    {
      q: 'Fitur regex apa yang sengaja tidak didukung crate `regex`?',
      options: [
        'Lookaround dan backreference',
        'Grup bernama dan grup tanpa tangkapan',
        'Kelas karakter unicode seperti `\\p{L}`',
        'Pengulangan malas seperti `.*?`',
      ],
      answer: 0,
      explain:
        'Crate `regex` menjamin waktu linear, sehingga ia menolak lookaround dan backreference. Bila benar-benar perlu, gunakan `fancy-regex`.',
    },
  ],
}
