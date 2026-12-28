import type { Chapter } from './types'

export const chTestingLanjut: Chapter = {
  number: 16,
  slug: 'testing-lanjut',
  title: 'Pengujian Lanjutan',
  subtitle: 'Dari satu `assert_eq!` ke rangkaian uji yang menangkap bug nyata: fixture, tabel kasus, properti, snapshot, tiruan, dan cakupan.',
  summary:
    'Menyusun fixture, uji berbasis tabel, properti dengan proptest, snapshot insta, tiruan lewat trait atau mockall, cakupan cargo-llvm-cov, dan uji async dengan #[tokio::test].',
  minutes: 30,
  level: 'Menengah',
  goals: [
    'Menyusun fixture dan helper uji tanpa mengulang data di setiap test.',
    'Menjalankan satu test sebagai tabel kasus dengan pesan gagal yang jelas.',
    'Menulis properti dengan `proptest` dan membaca hasil shrinking-nya.',
    'Meniru dependensi lewat trait, lalu mengukur cakupan dan menguji kode async.',
  ],
  blocks: [
    {
      kind: 'p',
      text: 'Teknisi pesawat tidak mengetes satu baut lalu menyimpulkan seluruh pesawat aman. Mereka punya daftar periksa: bagian mana yang diuji, dengan kondisi apa, dan hasil apa yang diharapkan. Uji perangkat lunak bekerja sama — `assert_eq!` hanyalah satu alat di kotak. Bab ini membuka kotak itu: cara menyiapkan data uji, menguji banyak kasus sekaligus, mencari input yang membuat kode gagal, dan memastikan bagian yang penting benar-benar tersentuh uji.',
    },
    {
      kind: 'table',
      head: ['Kebutuhan', 'Alat'],
      rows: [
        ['Data uji dipakai berulang', 'fungsi fixture di `mod tests`'],
        ['Banyak kasus, satu test', 'array `(masukan, harapan)` + loop'],
        ['Cari input yang merusak', '`proptest`'],
        ['Pastikan keluaran tidak berubah', '`insta`'],
        ['Ganti dependensi saat uji', 'trait + implementasi palsu, atau `mockall`'],
        ['Ukur baris yang diuji', '`cargo-llvm-cov`'],
        ['Uji fungsi async', '`#[tokio::test]`'],
      ],
    },
    {
      kind: 'code',
      lang: 'toml',
      title: 'Cargo.toml',
      code: `[package]
name = "kasir"
version = "0.1.0"
edition = "2024"

[dev-dependencies]
proptest = "1"
insta = "1"
tokio = { version = "1", features = ["macros", "rt"] }`,
    },
    { kind: 'h', text: 'Fixture: data siap pakai' },
    {
      kind: 'p',
      text: 'Fixture adalah fungsi yang membangun keadaan awal untuk uji. Ia menggantikan salinan data yang sama di sepuluh test. Buat helper sekecil mungkin — satu pembuat `Item`, satu pembuat `Pesanan` — sehingga test yang butuh variasi cukup mengubah satu field.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/lib.rs',
      code: `#[derive(Debug, Clone, PartialEq)]
pub struct Item {
    pub nama: String,
    pub harga: u32,
}

#[derive(Debug, Clone, PartialEq)]
pub struct Pesanan {
    pub id: u32,
    pub item: Vec<Item>,
    pub diskon: u8,
}

impl Pesanan {
    pub fn total(&self) -> u32 {
        let subtotal: u32 = self.item.iter().map(|i| i.harga).sum();
        subtotal - subtotal * u32::from(self.diskon) / 100
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn item(nama: &str, harga: u32) -> Item {
        Item { nama: nama.to_string(), harga }
    }

    fn pesanan_contoh() -> Pesanan {
        Pesanan {
            id: 1,
            item: vec![item("kopi", 20_000), item("roti", 15_000)],
            diskon: 10,
        }
    }

    #[test]
    fn total_memakai_diskon() {
        assert_eq!(pesanan_contoh().total(), 31_500);
    }

    #[test]
    fn total_tanpa_diskon() {
        let mut p = pesanan_contoh();
        p.diskon = 0;
        assert_eq!(p.total(), 35_000);
    }

    #[test]
    fn pesanan_kosong_bernilai_nol() {
        let p = Pesanan { id: 9, item: vec![], diskon: 25 };
        assert_eq!(p.total(), 0);
    }
}`,
      output: `running 3 tests
test tests::pesanan_kosong_bernilai_nol ... ok
test tests::total_memakai_diskon ... ok
test tests::total_tanpa_diskon ... ok

test result: ok. 3 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out`,
    },
    {
      kind: 'p',
      text: 'Modul uji diletakkan di berkas yang sama (`#[cfg(test)] mod tests`) sehingga ia bisa memakai item privat. Untuk helper yang dipakai beberapa berkas uji, buat `tests/common/mod.rs` dan tambahkan `mod common;` di tiap berkas di `tests/`.',
    },
    { kind: 'h', text: 'Uji berbasis tabel' },
    {
      kind: 'p',
      text: 'Menyalin test untuk setiap kasus membuat berkas panjang dan mudah lupa. Tabel kasus menggabungkannya: satu array berisi masukan dan harapan, satu loop, dan pesan gagal yang menyebut kasus mana yang salah. Saat satu kasus gagal, barisnya langsung menunjuk penyebab.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/lib.rs',
      code: `pub fn potong(teks: &str, maks: usize) -> String {
    teks.chars().take(maks).collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn potong_sesuai_batas() {
        let kasus = [
            ("halo", 2, "ha"),
            ("halo", 0, ""),
            ("halo", 9, "halo"),
            ("café", 3, "caf"),
            ("", 4, ""),
        ];
        for (masukan, maks, harap) in kasus {
            assert_eq!(
                potong(masukan, maks),
                harap,
                "masukan = {masukan:?}, maks = {maks}"
            );
        }
    }
}`,
      output: `running 1 test
test tests::potong_sesuai_batas ... ok

test result: ok. 1 passed; 0 failed`,
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Satu test per kasus lebih mudah dilacak',
      text: 'Tabel menghemat kode, tetapi ia berhenti pada kegagalan pertama dan hanya muncul satu nama test. Kalau kamu ingin tiap kasus terlihat di `cargo test`, pakai crate `rstest` dengan `#[rstest]` dan `#[case(...)]`: tiap kasus menjadi test tersendiri tanpa menulis ulang badan test.',
    },
    { kind: 'h', text: 'Properti dengan proptest' },
    {
      kind: 'p',
      text: 'Uji biasa memeriksa contoh yang kamu pikirkan. `proptest` membalik arahnya: kamu menyebut **sifat** yang harus selalu benar, lalu ia mencoba ratusan input acak. Bila satu gagal, ia menyusutkan (shrink) input itu sampai menemukan contoh terkecil yang masih gagal — dan itulah hadiah terbesarnya.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/lib.rs',
      code: `pub fn potong(teks: &str, maks: usize) -> String {
    teks.chars().take(maks).collect()
}

#[cfg(test)]
mod tests {
    use super::*;
    use proptest::prelude::*;

    proptest! {
        #[test]
        fn tidak_pernah_melebihi_maks(teks in "\\\\PC*", maks in 0usize..20) {
            let hasil = potong(&teks, maks);
            prop_assert!(hasil.chars().count() <= maks);
            prop_assert!(teks.starts_with(&hasil));
        }
    }
}`,
      output: `running 1 test
test tests::tidak_pernah_melebihi_maks ... ok

test result: ok. 1 passed; 0 failed`,
    },
    {
      kind: 'p',
      text: 'Ketika properti dilanggar, laporan menyebut input minimum yang memicunya. Contoh: bila `potong` memakai `&teks[..maks]` alih-alih `chars()`, laporan akan menyusut ke satu huruf dua byte seperti `"é"` dengan `maks = 1` — jauh lebih cepat dipahami daripada "gagal pada input ke-437".',
    },
    {
      kind: 'table',
      head: ['Strategi', 'Arti'],
      rows: [
        ['`0usize..20`', 'bilangan bulat dalam rentang'],
        ['`any::<String>()`', 'String acak apa pun, termasuk unicode'],
        ['`"\\\\PC*"`', 'teks apa pun tanpa karakter kendali'],
        ['`vec(any::<u8>(), 0..50)`', 'Vec dengan panjang acak'],
        ['`prop::option::of(any::<u32>())`', '`Option` acak'],
      ],
    },
    { kind: 'h', text: 'Snapshot dengan insta' },
    {
      kind: 'p',
      text: 'Sebagian keluaran lebih mudah diperiksa dengan mata daripada ditulis sebagai ekspektasi: laporan gabungan, keluaran CLI, JSON yang diformat. Snapshot menyimpan keluaran pertama ke berkas `.snap`, dan uji berikutnya membandingkan. Perubahan yang disengaja kamu setujui lewat review, perubahan tak sengaja langsung terlihat di diff.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/lib.rs',
      code: `pub fn ringkas(nilai: &[u32]) -> String {
    let total: u32 = nilai.iter().sum();
    let rata = f64::from(total) / nilai.len().max(1) as f64;
    format!("total={total} rata={rata:.1} n={}", nilai.len())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn ringkasan_tetap() {
        insta::assert_snapshot!(ringkas(&[120, 90, 210]));
    }
}`,
    },
    {
      kind: 'code',
      lang: 'text',
      title: 'src/snapshots/kasir__tests__ringkasan_tetap.snap',
      code: `---
source: src/lib.rs
expression: "ringkas(&[120, 90, 210])"
---
total=420 rata=140.0 n=3`,
    },
    {
      kind: 'p',
      text: 'Jalankan `cargo install cargo-insta` sekali, lalu `cargo insta test --review` untuk melihat dan menyetujui snapshot baru atau yang berubah. Di CI, `cargo insta test --check` gagal bila ada snapshot usang — itu yang kamu mau: perubahan keluaran tidak boleh lolos tanpa disadari.',
    },
    {
      kind: 'callout',
      tone: 'warn',
      title: 'Snapshot bukan pengganti asersi',
      text: 'Snapshot yang diperbarui sembarangan sama dengan menghapus uji. Ia berguna untuk keluaran yang panjang dan sulit ditulis ulang, bukan untuk memeriksa satu angka — untuk itu tetap pakai `assert_eq!` supaya niatnya terbaca.',
    },
    { kind: 'h', text: 'Tiruan lewat trait, dan kapan mockall' },
    {
      kind: 'p',
      text: 'Kode yang mengirim email tidak bisa benar-benar mengirim email saat uji. Solusi Rust yang paling lurus: bergantung pada trait, bukan tipe konkret. Uji memakai implementasi palsu yang mencatat panggilan atau sengaja gagal.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/lib.rs',
      code: `pub trait Pengirim {
    fn kirim(&mut self, ke: &str, isi: &str) -> Result<(), String>;
}

pub struct Notifikasi<'a> {
    pengirim: &'a mut dyn Pengirim,
}

impl<'a> Notifikasi<'a> {
    pub fn baru(pengirim: &'a mut dyn Pengirim) -> Self {
        Self { pengirim }
    }

    pub fn kabari(&mut self, ke: &str, saldo: u32) -> Result<(), String> {
        if saldo == 0 {
            return Ok(());
        }
        self.pengirim.kirim(ke, &format!("saldo kamu {saldo}"))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[derive(Default)]
    struct Palsu {
        tercatat: Vec<(String, String)>,
        gagal: bool,
    }

    impl Pengirim for Palsu {
        fn kirim(&mut self, ke: &str, isi: &str) -> Result<(), String> {
            if self.gagal {
                return Err("jaringan mati".to_string());
            }
            self.tercatat.push((ke.to_string(), isi.to_string()));
            Ok(())
        }
    }

    #[test]
    fn tidak_mengirim_saat_saldo_nol() {
        let mut palsu = Palsu::default();
        {
            let mut n = Notifikasi::baru(&mut palsu);
            n.kabari("budi", 0).unwrap();
        }
        assert!(palsu.tercatat.is_empty());
    }

    #[test]
    fn mengirim_pesan_berisi_saldo() {
        let mut palsu = Palsu::default();
        {
            let mut n = Notifikasi::baru(&mut palsu);
            n.kabari("budi", 5_000).unwrap();
        }
        assert_eq!(palsu.tercatat.len(), 1);
        assert!(palsu.tercatat[0].1.contains("5000"));
    }

    #[test]
    fn galat_pengirim_diteruskan() {
        let mut palsu = Palsu { gagal: true, ..Palsu::default() };
        let mut n = Notifikasi::baru(&mut palsu);
        assert_eq!(n.kabari("budi", 100).unwrap_err(), "jaringan mati");
    }
}`,
      output: `running 3 tests
test tests::galat_pengirim_diteruskan ... ok
test tests::mengirim_pesan_berisi_saldo ... ok
test tests::tidak_mengirim_saat_saldo_nol ... ok

test result: ok. 3 passed; 0 failed`,
    },
    {
      kind: 'p',
      text: 'Blok `{ ... }` di dua test pertama bukan hiasan: `Notifikasi` meminjam `palsu` secara mutable, jadi pemeriksaan `palsu.tercatat` baru boleh dilakukan setelah pinjaman itu berakhir. Ini juga pengingat bahwa desain yang membuat uji mudah biasanya desain yang baik.',
    },
    {
      kind: 'p',
      text: 'Kalau sebuah trait punya banyak metode dan kamu hanya butuh satu, menulis implementasi palsu penuh melelahkan. Di situ `mockall` berguna: `#[automock]` membuat tiruan dengan ekspektasi seperti `palsu.expect_kirim().times(1).returning(...)`. Untuk kasus sehari-hari, trait kecil dan struct `Palsu` manual lebih mudah dibaca.',
    },
    { kind: 'h', text: 'Cakupan dan uji async' },
    {
      kind: 'p',
      text: 'Cakupan (coverage) menjawab "baris mana yang tidak pernah dijalankan uji?". Ia bukan ukuran kualitas — 100% cakupan tetap bisa penuh bug logika — tetapi ia menemukan cabang yang terlupakan, seperti penanganan galat.',
    },
    {
      kind: 'code',
      lang: 'bash',
      title: 'Terminal',
      code: `cargo install cargo-llvm-cov
cargo llvm-cov --summary-only
cargo llvm-cov --fail-under-lines 80`,
      output: `Filename                      Regions    Missed Regions     Cover   Lines
---------------------------------------------------------------------------
src/lib.rs                         42                 5    88.10%     120
TOTAL                              42                 5    88.10%     120`,
    },
    {
      kind: 'p',
      text: 'Untuk kode async, `#[tokio::test]` menjalankan future sampai selesai. Ia memakai runtime single-thread kecuali kamu memilih `#[tokio::test(flavor = "multi_thread")]`, dan urutan eksekusi tetap tidak boleh diandalkan — uji yang lulus hanya karena urutan kebetulan akan gagal di mesin lain.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/lib.rs',
      code: `pub async fn tambah(a: i32, b: i32) -> i32 {
    tokio::task::yield_now().await;
    a + b
}

#[cfg(test)]
mod tests {
    use super::*;

    #[tokio::test]
    async fn dua_future_sekaligus() {
        let (a, b) = tokio::join!(tambah(1, 2), tambah(3, 4));
        assert_eq!((a, b), (3, 7));
    }

    #[tokio::test]
    async fn jeda_waktu_tidak_membuat_uji_lambat() {
        let mulai = std::time::Instant::now();
        tokio::time::sleep(std::time::Duration::from_secs(30)).await;
        assert!(mulai.elapsed() < std::time::Duration::from_secs(1));
    }
}`,
      output: `running 2 tests
test tests::dua_future_sekaligus ... ok
test tests::jeda_waktu_tidak_membuat_uji_lambat ... ok

test result: ok. 2 passed; 0 failed`,
    },
    {
      kind: 'callout',
      tone: 'info',
      title: 'Waktu dipalsukan, bukan ditunggu',
      text: 'Contoh terakhir hanya lulus karena `#[tokio::test]` mengaktifkan waktu virtual: `sleep(30s)` selesai seketika saat tidak ada tugas lain. Di kode produksi waktu nyata tetap dipakai. Untuk uji yang butuh jam tertentu, suntikkan jam lewat parameter alih-alih memanggil `SystemTime::now()` langsung.',
    },
    {
      kind: 'exercise',
      title: 'Latihan 1 — Tabel untuk fizzbuzz',
      prompt:
        'Tulis `fn fizzbuzz(n: u32) -> String` yang mengembalikan `"FizzBuzz"` untuk kelipatan 15, `"Fizz"` untuk kelipatan 3, `"Buzz"` untuk kelipatan 5, dan angkanya sebagai teks untuk sisanya. Uji dengan tabel kasus 1, 3, 5, 15, dan 30, lalu tambahkan satu properti dengan `proptest` yang memastikan hasilnya tidak pernah kosong.',
      lang: 'rust',
      solution: `pub fn fizzbuzz(n: u32) -> String {
    match (n % 3, n % 5) {
        (0, 0) => "FizzBuzz".to_string(),
        (0, _) => "Fizz".to_string(),
        (_, 0) => "Buzz".to_string(),
        _ => n.to_string(),
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use proptest::prelude::*;

    #[test]
    fn tabel_kasus() {
        let kasus = [
            (1, "1"),
            (3, "Fizz"),
            (5, "Buzz"),
            (15, "FizzBuzz"),
            (30, "FizzBuzz"),
        ];
        for (n, harap) in kasus {
            assert_eq!(fizzbuzz(n), harap, "n = {n}");
        }
    }

    proptest! {
        #[test]
        fn tidak_pernah_kosong(n in any::<u32>()) {
            prop_assert!(!fizzbuzz(n).is_empty());
        }
    }
}`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 2 — Tiruan penyimpanan yang gagal',
      prompt:
        'Buat trait `Penyimpanan` dengan metode `simpan(&mut self, kunci: &str, nilai: &str) -> Result<(), String>`. Fungsi `simpan_profil(penyimpanan: &mut dyn Penyimpanan, nama: &str) -> Result<(), String>` menyimpan nama dengan kunci `"nama"` dan mengubah galat menjadi pesan `simpan gagal: <alasan>`. Uji dua jalur: tiruan yang berhasil mencatat kunci, dan tiruan yang selalu gagal.',
      lang: 'rust',
      solution: `pub trait Penyimpanan {
    fn simpan(&mut self, kunci: &str, nilai: &str) -> Result<(), String>;
}

pub fn simpan_profil(
    penyimpanan: &mut dyn Penyimpanan,
    nama: &str,
) -> Result<(), String> {
    penyimpanan
        .simpan("nama", nama)
        .map_err(|e| format!("simpan gagal: {e}"))
}

#[cfg(test)]
mod tests {
    use super::*;

    struct Baik {
        isi: Vec<(String, String)>,
    }

    impl Penyimpanan for Baik {
        fn simpan(&mut self, kunci: &str, nilai: &str) -> Result<(), String> {
            self.isi.push((kunci.to_string(), nilai.to_string()));
            Ok(())
        }
    }

    struct Rusak;

    impl Penyimpanan for Rusak {
        fn simpan(&mut self, _kunci: &str, _nilai: &str) -> Result<(), String> {
            Err("disk penuh".to_string())
        }
    }

    #[test]
    fn menyimpan_dengan_kunci_nama() {
        let mut p = Baik { isi: Vec::new() };
        simpan_profil(&mut p, "Budi").unwrap();
        assert_eq!(p.isi, vec![("nama".to_string(), "Budi".to_string())]);
    }

    #[test]
    fn galat_dibungkus_dengan_pesan_jelas() {
        let mut p = Rusak;
        assert_eq!(
            simpan_profil(&mut p, "Budi").unwrap_err(),
            "simpan gagal: disk penuh"
        );
    }
}`,
    },
  ],
  quiz: [
    {
      q: 'Di mana modul `#[cfg(test)] mod tests` biasanya diletakkan agar bisa menguji item privat?',
      options: [
        'Di berkas yang sama dengan kode yang diuji',
        'Di folder `tests/`, satu berkas untuk tiap modul',
        'Di `src/tests.rs` yang dideklarasikan dengan `pub mod`',
        'Di `benches/`, bersama kode pengukuran',
      ],
      answer: 0,
      explain:
        'Modul uji di berkas yang sama adalah anak modul induk, sehingga bisa mengakses item privat. Berkas di `tests/` hanya bisa memakai API publik.',
    },
    {
      q: 'Apa keuntungan uji berbasis tabel dibanding menyalin test per kasus?',
      options: [
        'Kasus baru cukup satu baris, dan pesan gagal menyebut kasusnya',
        'Setiap baris tabel berjalan di thread sendiri sehingga lebih cepat',
        'Compiler memeriksa bahwa tabelnya memuat semua kemungkinan input',
        'Test berhenti di kasus pertama tanpa perlu menulis pesan',
      ],
      answer: 0,
      explain:
        'Tabel menghemat kode dan pesan kustom menunjukkan masukan mana yang gagal. Kekurangannya, eksekusi berhenti di kegagalan pertama.',
    },
    {
      q: 'Bagaimana `proptest` mengetahui bahwa sebuah properti dilanggar?',
      options: [
        'Lewat `prop_assert!` di dalam blok `proptest!`',
        'Dengan membandingkan hasilnya dengan snapshot dari run sebelumnya',
        'Dengan menghitung cabang kode yang belum pernah dijalankan',
        'Dengan mencoba semua nilai yang mungkin satu per satu',
      ],
      answer: 0,
      explain:
        '`proptest!` menghasilkan input acak dan menjalankan blok; `prop_assert!` melaporkan pelanggaran beserta input yang menyusut ke bentuk minimum.',
    },
    {
      q: 'Apa arti "shrinking" pada proptest?',
      options: [
        'Menyederhanakan input yang gagal sampai didapat contoh terkecilnya',
        'Mengurangi jumlah percobaan supaya test selesai lebih cepat',
        'Memperkecil rentang input acak setiap kali test lolos',
        'Menghapus kasus uji yang hasilnya selalu sama',
      ],
      answer: 0,
      explain:
        'Shrinking mengubah input gagal menjadi lebih sederhana (angka lebih kecil, string lebih pendek) supaya penyebabnya mudah dibaca.',
    },
    {
      q: 'Perintah apa yang memeriksa snapshot usang di CI?',
      options: [
        '`cargo insta test --check`',
        '`cargo insta review`',
        '`cargo insta accept`',
        '`cargo test --snapshots`',
      ],
      answer: 0,
      explain:
        '`--check` gagal bila ada snapshot yang tidak cocok, tanpa menulis ulang berkas. `review` dipakai manusia saat memperbarui snapshot dengan sengaja.',
    },
    {
      q: 'Kenapa snapshot tidak cocok untuk memeriksa satu angka hasil perhitungan?',
      options: [
        'Karena maksud ujinya tidak terbaca dan mudah disetujui tanpa dicek',
        'Karena snapshot hanya bisa menyimpan teks berformat JSON atau YAML',
        'Karena angka selalu dibulatkan saat snapshot disimpan ke berkas',
        'Karena snapshot harus dibuat ulang setiap kali test dijalankan',
      ],
      answer: 0,
      explain:
        'Untuk satu nilai, `assert_eq!` menyatakan harapan secara eksplisit. Snapshot lebih cocok untuk keluaran panjang yang sulit ditulis ulang.',
    },
    {
      q: 'Kenapa pendekatan trait + implementasi palsu sering lebih baik daripada framework mock?',
      options: [
        'Karena lebih mudah dibaca dan tidak menambah dependensi',
        'Karena framework mock di Rust hanya bekerja untuk fungsi async',
        'Karena implementasi palsu ikut dipakai di build produksi',
        'Karena mock tidak bisa memeriksa apakah sebuah method dipanggil',
      ],
      answer: 0,
      explain:
        'Trait kecil memaksa batas dependensi yang jelas. `mockall` berguna saat trait besar dan hanya satu metode yang relevan.',
    },
    {
      q: 'Pada contoh `Notifikasi`, kenapa pemeriksaan `palsu.tercatat` diletakkan setelah blok `{ ... }`?',
      options: [
        'Karena `palsu` masih dipinjam mutable selama `Notifikasi` hidup',
        'Karena `Notifikasi::baru` mengambil alih `palsu` untuk selamanya',
        'Karena `assert!` tidak boleh dipakai di dalam blok bersarang',
        'Karena isi `tercatat` baru ditulis saat fungsi test selesai',
      ],
      answer: 0,
      explain:
        'Pinjaman mutable berakhir saat `Notifikasi` di-drop di akhir blok; setelah itu `palsu` bisa dipinjam lagi untuk diperiksa.',
    },
    {
      q: 'Apa yang diukur `cargo llvm-cov`?',
      options: [
        'Baris dan cabang yang dijalankan oleh test',
        'Berapa lama tiap test berjalan dibanding run sebelumnya',
        'Berapa persen fungsi publik yang punya dokumentasi',
        'Seberapa besar kemungkinan kodenya mengandung bug',
      ],
      answer: 0,
      explain:
        'Cakupan hanya menunjukkan bagian yang tidak tersentuh uji. Ia tidak membuktikan logika benar, tetapi menemukan cabang yang terlupakan.',
    },
    {
      q: 'Kenapa uji async tidak boleh bergantung pada urutan eksekusi task?',
      options: [
        'Karena urutan penjadwalan task tidak dijamin dan bisa berbeda di tiap mesin',
        'Karena `tokio` selalu menjalankan task dari yang paling baru dibuat',
        'Karena task yang belum selesai dibatalkan saat test berikutnya mulai',
        'Karena `#[tokio::test]` mengacak urutan setiap baris `await`',
      ],
      answer: 0,
      explain:
        'Runtime boleh menjadwalkan task dalam urutan berbeda. Uji yang lulus karena urutan kebetulan akan rapuh; sinkronkan dengan channel atau `join!`.',
    },
  ],
}
