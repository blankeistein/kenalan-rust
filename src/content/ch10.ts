import type { Chapter } from './types'

export const ch10: Chapter = {
  number: 10,
  slug: 'testing',
  title: 'Pengujian dengan cargo test',
  subtitle: 'Unit test, integration test, dan doc test — semuanya sudah ada di dalam cargo.',
  summary: 'Atribut #[test], macro assert, should_panic, test yang mengembalikan Result, dan integrasi.',
  minutes: 24,
  level: 'Menengah',
  goals: [
    'Menulis unit test di modul `tests` dengan `#[cfg(test)]`.',
    'Memakai `assert!`, `assert_eq!`, dan `assert_ne!` beserta pesan kustom.',
    'Menguji panic dengan `#[should_panic]` dan hasil `Result` dengan `?`.',
    'Membedakan unit test, integration test, dan doc test.',
  ],
  blocks: [
    {
      kind: 'p',
      text: 'Testing di Rust tidak butuh framework pihak ketiga. `cargo test` mengompilasi crate dalam mode test, menjalankan setiap fungsi ber-atribut `#[test]` secara paralel, dan melaporkan hasilnya.',
    },
    { kind: 'h', text: 'Unit test' },
    {
      kind: 'p',
      text: 'Unit test ditaruh di modul yang sama dengan `#[cfg(test)]`, sehingga hanya dikompilasi saat testing dan tetap bisa mengakses item privat.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/lib.rs',
      code: `pub fn tambah(a: i32, b: i32) -> i32 {
    a + b
}

fn normalisasi(teks: &str) -> String {
    teks.trim().to_lowercase()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn tambah_dua_bilangan() {
        assert_eq!(tambah(2, 3), 5);
    }

    #[test]
    fn tambah_negatif() {
        assert_eq!(tambah(-2, -3), -5);
        assert_ne!(tambah(-2, 3), 0);
    }

    #[test]
    fn normalisasi_menghapus_spasi() {
        let hasil = normalisasi("  RuSt  ");
        assert_eq!(hasil, "rust");
        assert!(hasil.chars().all(|c| !c.is_whitespace()));
    }
}`,
    },
    {
      kind: 'code',
      lang: 'bash',
      title: 'Terminal',
      code: `cargo test`,
      output: `   Compiling contoh_test v0.1.0 (/home/kamu/contoh_test)
    Finished \`test\` profile [unoptimized + debuginfo] target(s) in 0.51s
     Running unittests src/lib.rs (target/debug/deps/contoh_test-1c2d3e)

running 3 tests
test tests::tambah_dua_bilangan ... ok
test tests::tambah_negatif ... ok
test tests::normalisasi_menghapus_spasi ... ok

test result: ok. 3 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out; finished in 0.00s`,
    },
    {
      kind: 'table',
      head: ['Macro', 'Lolos bila'],
      rows: [
        ['`assert!(kondisi)`', 'Kondisi bernilai `true`'],
        ['`assert_eq!(a, b)`', '`a == b`, mencetak kedua nilai bila gagal'],
        ['`assert_ne!(a, b)`', '`a != b`'],
        ['`assert!(x, "pesan {}", v)`', 'Kondisi benar, pesan dipakai saat gagal'],
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'assert_eq membutuhkan PartialEq + Debug',
      text: 'Karena macro mencetak nilai saat gagal, tipe yang diuji harus mengimplementasikan `Debug`. Tambahkan `#[derive(Debug, PartialEq)]` pada struct yang diuji.',
    },
    { kind: 'h', text: 'Menguji panic' },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/lib.rs',
      code: `pub fn bagi(a: i32, b: i32) -> i32 {
    assert!(b != 0, "pembagi tidak boleh nol");
    a / b
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    #[should_panic(expected = "pembagi tidak boleh nol")]
    fn bagi_nol_panic() {
        bagi(10, 0);
    }
}`,
    },
    {
      kind: 'p',
      text: 'Gunakan `expected = "..."` agar test tidak lolos hanya karena panic di tempat lain. Tanpa itu, panic apa pun dianggap berhasil.',
    },
    { kind: 'h', text: 'Test yang mengembalikan Result' },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/lib.rs',
      code: `pub fn parse_positif(teks: &str) -> Result<i32, String> {
    let n: i32 = teks.parse().map_err(|e| format!("{e}"))?;
    if n <= 0 {
        return Err(String::from("harus positif"));
    }
    Ok(n)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn valid() -> Result<(), String> {
        let n = parse_positif("42")?;
        assert_eq!(n, 42);
        Ok(())
    }

    #[test]
    fn negatif_ditolak() {
        assert!(parse_positif("-5").is_err());
        assert_eq!(parse_positif("abc"), Err(String::from(
            "invalid digit found in string"
        )));
    }
}`,
    },
    { kind: 'h', text: 'Integration test' },
    {
      kind: 'p',
      text: 'Integration test berada di folder `tests/` dan memakai crate layaknya pemakai luar — hanya API publik yang bisa diuji. Setiap berkas adalah crate test tersendiri.',
    },
    {
      kind: 'code',
      lang: 'text',
      title: 'Struktur proyek',
      code: `contoh_test/
├── Cargo.toml
├── src/
│   └── lib.rs
└── tests/
    └── integrasi.rs`,
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'tests/integrasi.rs',
      code: `use contoh_test::tambah;

#[test]
fn menambah_dari_luar_crate() {
    assert_eq!(tambah(40, 2), 42);
}`,
    },
    {
      kind: 'p',
      text: 'Jika butuh helper bersama antar berkas test, taruh di `tests/common/mod.rs`, bukan `tests/common.rs` — berkas di `tests/` yang punya fungsi `#[test]` akan dijalankan sebagai crate test.',
    },
    { kind: 'h', text: 'Doc test' },
    {
      kind: 'p',
      text: 'Contoh kode di komentar `///` ikut dijalankan oleh `cargo test`. Ini menjaga dokumentasi tetap sinkron dengan perilaku sebenarnya.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/lib.rs',
      code: `/// Menghitung faktorial secara iteratif.
///
/// # Contoh
///
/// \`\`\`
/// use contoh_test::faktorial;
///
/// assert_eq!(faktorial(0), 1);
/// assert_eq!(faktorial(5), 120);
/// \`\`\`
///
/// # Panics
///
/// Panic bila \`n > 20\` karena melampaui kapasitas \`u64\`.
pub fn faktorial(n: u32) -> u64 {
    (1..=n as u64).product::<u64>().max(1)
}`,
    },
    {
      kind: 'code',
      lang: 'bash',
      title: 'Terminal',
      code: `cargo test`,
      output: `   Doc-tests contoh_test

running 1 test
test src/lib.rs - faktorial (line 5) ... ok

test result: ok. 1 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out`,
    },
    { kind: 'h', text: 'Menjalankan test tertentu' },
    {
      kind: 'table',
      head: ['Perintah', 'Fungsi'],
      rows: [
        ['`cargo test nama`', 'Hanya test yang namanya mengandung "nama"'],
        ['`cargo test -- --nocapture`', 'Tampilkan `println!` selama test'],
        ['`cargo test -- --test-threads=1`', 'Jalankan berurutan (berguna untuk test berbagi state)'],
        ['`cargo test -- --ignored`', 'Jalankan test bertanda `#[ignore]`'],
        ['`cargo test --lib`', 'Hanya unit test library'],
        ['`cargo test --test integrasi`', 'Hanya satu berkas integration test'],
      ],
    },
    {
      kind: 'code',
      lang: 'bash',
      title: 'Terminal',
      code: `cargo test tambah -- --nocapture`,
      output: `running 2 tests
test tests::tambah_dua_bilangan ... ok
test tests::tambah_negatif ... ok

test result: ok. 2 passed; 0 failed; 0 ignored; 0 measured; 1 filtered out`,
    },
    {
      kind: 'callout',
      tone: 'info',
      title: 'Test paralel dan state global',
      text: 'Test berjalan paralel secara default. Hindari variabel `static mut` atau berkas bersama; jika terpaksa, gunakan `--test-threads=1` atau kunci seperti `Mutex` pada `OnceLock`.',
    },
    {
      kind: 'exercise',
      title: 'Latihan 1 — Test untuk `rata_rata`',
      prompt:
        'Tulis fungsi `rata_rata(&[f64]) -> Option<f64>` yang mengembalikan `None` untuk slice kosong. Tambahkan minimal tiga unit test: slice kosong, satu elemen, dan beberapa elemen. Gunakan `assert_eq!` untuk kasus yang pasti.',
      lang: 'rust',
      solution: `pub fn rata_rata(angka: &[f64]) -> Option<f64> {
    if angka.is_empty() {
        return None;
    }
    Some(angka.iter().sum::<f64>() / angka.len() as f64)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn kosong_mengembalikan_none() {
        assert_eq!(rata_rata(&[]), None);
    }

    #[test]
    fn satu_elemen() {
        assert_eq!(rata_rata(&[7.0]), Some(7.0));
    }

    #[test]
    fn beberapa_elemen() {
        let hasil = rata_rata(&[2.0, 4.0, 6.0]).unwrap();
        assert!((hasil - 4.0).abs() < f64::EPSILON);
    }
}`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 2 — Test untuk kasus batas',
      prompt:
        'Tulis fungsi `fn pembagi_terbesar(n: u32) -> Option<u32>` yang mengembalikan `None` untuk 0 dan 1. Buat modul `#[cfg(test)]` dengan tiga test termasuk dua kasus batas.',
      lang: 'rust',
      solution: `pub fn pembagi_terbesar(n: u32) -> Option<u32> {
    (2..n).rev().find(|k| n % k == 0)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn nol_tidak_punya_pembagi() {
        assert_eq!(pembagi_terbesar(0), None);
    }

    #[test]
    fn satu_tidak_punya_pembagi() {
        assert_eq!(pembagi_terbesar(1), None);
    }

    #[test]
    fn dua_belas_punya_enam() {
        assert_eq!(pembagi_terbesar(12), Some(6));
    }
}`,
    },
  ],
  quiz: [
    {
      q: 'Kenapa modul test memakai `#[cfg(test)]`?',
      options: [
        'Agar test dijalankan otomatis setiap kali `cargo build`',
        'Agar kode test hanya dikompilasi saat menjalankan `cargo test`',
        'Agar test bisa mengakses fungsi privat dari crate lain',
        'Agar test berjalan di proses terpisah dan tidak saling mengganggu',
      ],
      answer: 1,
      explain:
        '`cfg(test)` adalah konfigurasi kondisional. Modul itu dihilangkan dari build normal sehingga binary produksi tidak membawa kode test.',
    },
    {
      q: 'Apa fungsi `#[should_panic(expected = "pesan")]`?',
      options: [
        'Melewati test itu dan mencetak alasannya di laporan',
        'Test lolos hanya bila panic dengan pesan yang memuat teks itu',
        'Menganggap test lolos, baik fungsinya panic maupun tidak',
        'Mengganti pesan panic asli dengan teks yang kita tulis',
      ],
      answer: 1,
      explain:
        'Test dianggap lolos bila panic muncul dengan pesan yang mengandung teks yang diminta, sehingga panic tak terduga tidak lolos diam-diam.',
    },
    {
      q: 'Di mana integration test diletakkan?',
      options: [
        '`src/tests/` di sebelah `main.rs`',
        '`tests/` di root paket',
        '`src/lib.rs` di dalam `mod tests`',
        '`target/tests/`',
      ],
      answer: 1,
      explain:
        'Folder `tests/` di root crate; setiap berkas di sana dikompilasi sebagai crate terpisah yang mengimpor library seperti pengguna eksternal.',
    },
    {
      q: 'Bisakah integration test menguji fungsi privat?',
      options: [
        'Bisa, asalkan fungsinya ditandai `pub(crate)`',
        'Tidak, ia hanya melihat API publik',
        'Bisa, asalkan modul test-nya memakai `#[cfg(test)]`',
        'Bisa, karena test selalu melihat seluruh isi crate',
      ],
      answer: 1,
      explain:
        'Integration test adalah crate terpisah, jadi hanya item `pub` yang bisa diakses. Fungsi privat diuji lewat unit test di modul yang sama.',
    },
    {
      q: 'Kapan sebaiknya memakai integrasi test di `tests/` alih-alih unit test di dalam modul?',
      options: [
        'Saat ingin menguji seperti pemakai crate',
        'Saat ingin menguji fungsi privat tanpa mengubah visibilitasnya',
        'Saat ingin test berjalan tanpa mengompilasi crate utama',
        'Saat ingin memeriksa field privat sebuah struct setelah diubah',
      ],
      answer: 0,
      explain:
        'Integration test di `tests/` dikompilasi sebagai crate terpisah, jadi hanya bisa memakai API publik.',
    },
    {
      q: 'Bagaimana menjalankan satu test tertentu saja?',
      options: [
        '`cargo test nama_test`',
        '`cargo run nama_test`',
        '`cargo build nama_test`',
        '`cargo check --test`',
      ],
      answer: 0,
      explain:
        'Cargo meneruskan nama itu sebagai filter ke test harness, sehingga hanya test yang cocok dijalankan.',
    },
  ],
}
