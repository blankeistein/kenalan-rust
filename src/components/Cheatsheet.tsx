import type { ReactNode } from 'react'
import { Inline } from './Prose'
import { Icon } from './Icon'

type Props = {
  onBeranda: () => void
}

function Tabel({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {head.map((h, i) => (
              <th key={i}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => (
                <td key={j}>
                  <Inline text={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <h3 style={{ font: 'var(--md-headline-small)', fontWeight: 600, margin: '36px 0 8px' }}>
        {title}
      </h3>
      {children}
    </>
  )
}

export function Cheatsheet({ onBeranda }: Props) {
  return (
    <article className="content-inner">
      <nav className="breadcrumb" aria-label="Remah roti">
        <button onClick={onBeranda}>Beranda</button>
        <Icon name="chevronRight" size={12} />
        <span>Ringkasan Rust</span>
      </nav>

      <header className="lesson-head">
        <p className="eyebrow">Referensi cepat</p>
        <h1>Ringkasan Rust &amp; Error Umum</h1>
        <p className="lesson-lead">
          Satu halaman untuk diintip saat menulis kode, plus arti pesan error compiler yang paling
          sering muncul.
        </p>
      </header>

      <div className="prose" style={{ marginTop: 8 }}>
        <Section title="Perintah cargo">
          <Tabel
            head={['Perintah', 'Kegunaan']}
            rows={[
              ['`cargo new nama --lib`', 'Proyek library baru'],
              ['`cargo run -- argumen`', 'Jalankan binary dengan argumen; `--` memisahkan dari flag cargo'],
              ['`cargo check`', 'Cek tipe tanpa codegen, paling cepat saat menulis'],
              ['`cargo test nama_test`', 'Jalankan test yang namanya cocok'],
              ['`cargo clippy -- -D warnings`', 'Lint ketat; peringatan dianggap error (cocok untuk CI)'],
              ['`cargo fmt --check`', 'Verifikasi format tanpa mengubah berkas'],
              ['`cargo add crate`', 'Tambah dependency ke Cargo.toml'],
              ['`cargo tree`', 'Lihat pohon dependency'],
              ['`cargo doc --open`', 'Bangun dan buka dokumentasi HTML'],
            ]}
          />
        </Section>

        <Section title="Deklarasi dasar">
          <Tabel
            head={['Pola', 'Arti']}
            rows={[
              ['`let x = 1;`', 'Binding immutable, tipe disimpulkan'],
              ['`let mut x = 1;`', 'Binding mutable'],
              ['`let x: u64 = 1;`', 'Anotasi tipe eksplisit'],
              ['`const N: u8 = 3;`', 'Konstanta kompilasi, wajib bertipe'],
              ['`static S: &str = "a";`', 'Satu alamat tetap sepanjang program'],
              ['`fn f(a: i32) -> i32 { a }`', 'Fungsi; ekspresi terakhir menjadi nilai balik'],
              ['`struct P { x: i32 }`', 'Struct bernama field'],
              ['`struct T(i32);`', 'Tuple struct'],
              ['`enum E { A, B(i32) }`', 'Enum dengan varian data'],
              ['`impl P { fn f(&self) {} }`', 'Blok method'],
              ['`trait T { fn f(&self); }`', 'Definisi trait'],
              ['`impl T for P { }`', 'Implementasi trait untuk tipe'],
            ]}
          />
        </Section>

        <Section title="Tipe dan format">
          <Tabel
            head={['Tipe', 'Catatan']}
            rows={[
              ['`i32` / `u32`', 'Default bilangan bulat `i32`; `usize` untuk indeks'],
              ['`f64`', 'Default pecahan, presisi ganda'],
              ['`String`', 'Buffer UTF-8 yang dimiliki, bisa tumbuh'],
              ['`&str`', 'Slice string, dipinjam'],
              ['`&[T]`', 'Slice dari array atau Vec'],
              ['`Vec<T>`', 'Array dinamis di heap'],
              ['`Option<T>`', '`Some(v)` atau `None` — pengganti null'],
              ['`Result<T, E>`', '`Ok(v)` atau `Err(e)`'],
              ['`Box<T>`', 'Kepemilikan tunggal di heap'],
              ['`Rc<T>` / `Arc<T>`', 'Kepemilikan bersama; `Arc` untuk antar thread'],
            ]}
          />
          <Tabel
            head={['Format', 'Hasil untuk 3.14159']}
            rows={[
              ['`{}`', '3.14159'],
              ['`{:.2}`', '3.14'],
              ['`{:?}`', '3.14159 (Debug)'],
              ['`{:#?}`', 'Pretty Debug (multibaris)'],
              ['`{:>8}`', '3.14159 dengan lebar 8, rata kanan'],
              ['`{:<8}|`', '3.14159 |'],
              ['`{:b}` / `{:x}` / `{:o}`', 'Biner / heksadesimal / oktal'],
              ['`{n}`', 'Inline variabel bernama `n`'],
            ]}
          />
        </Section>

        <Section title="Ownership dan borrowing">
          <Tabel
            head={['Situasi', 'Yang terjadi']}
            rows={[
              ['`let b = a;` (non-Copy)', 'Move; `a` tidak valid lagi'],
              ['`let b = a.clone();`', 'Salinan dalam, dua pemilik independen'],
              ['`let b = a;` (Copy)', 'Salinan nilai, keduanya valid'],
              ['`&a`', 'Pinjaman immutable; boleh banyak'],
              ['`&mut a`', 'Pinjaman mutable; hanya satu, tanpa `&` lain'],
              ['`fn f(&str)`', 'Menerima `String` lewat deref coercion'],
              ['`a` dikirim ke fungsi', 'Dipindah; pakai `&a` bila masih butuh'],
            ]}
          />
        </Section>

        <Section title="Koleksi dan iterator">
          <Tabel
            head={['Kode', 'Hasil']}
            rows={[
              ['`vec![1, 2, 3]`', 'Membuat Vec'],
              ['`v.push(x)` / `v.pop()`', 'Tambah di akhir / ambil `Option<T>` dari akhir'],
              ['`v.get(i)`', '`Option<&T>`, aman'],
              ['`map.entry(k).or_insert(0)`', 'Ambil `&mut V`, buat default bila tidak ada'],
              ['`s.push_str("a")`', 'Menambah `&str` ke String'],
              ['`s.chars()` / `s.bytes()`', 'Iterasi karakter / byte'],
              ['`"a,b".split(\',\')`', 'Iterator potongan'],
              ['`it.map(..).filter(..).collect::<Vec<_>>()`', 'Rantai iterator menjadi Vec'],
              ['`it.sum::<i32>()` / `.count()`', 'Konsumsi iterator menjadi nilai'],
              ['`for (i, x) in v.iter().enumerate()`', 'Indeks + elemen'],
            ]}
          />
        </Section>

        <Section title="Error handling">
          <Tabel
            head={['Kode', 'Arti']}
            rows={[
              ['`?`', 'Sebarkan `Err`/`None` ke pemanggil, konversi lewat `From`'],
              ['`unwrap()` / `expect("..")`', 'Ambil nilai atau panic'],
              ['`unwrap_or(v)` / `unwrap_or_else(|| ..)`', 'Nilai default bila kosong'],
              ['`ok_or(e)`', '`Option` → `Result`'],
              ['`map_err(|e| ..)`', 'Ubah tipe error'],
              ['`panic!("..")`', 'Hentikan program: untuk bug, bukan input pengguna'],
              ['`Box<dyn Error>`', 'Tipe error umum untuk aplikasi kecil'],
            ]}
          />
        </Section>

        <Section title="Trait, generik, lifetime">
          <Tabel
            head={['Bentuk', 'Kapan dipakai']}
            rows={[
              ['`fn f<T: Display>(x: T)`', 'Generik dengan bound'],
              ['`fn f(x: impl Display)`', 'Sintaks ringkas untuk satu bound'],
              ['`fn f() -> impl Iterator<Item = i32>`', 'Kembalikan tipe tak bernama'],
              ['`fn f(x: &dyn Display)`', 'Dispatch dinamis, ukuran tak diketahui'],
              ['`where T: A + B`', 'Bound banyak dan kompleks'],
              ["fn f<'a>(x: &'a str) -> &'a str", 'Hubungkan umur output ke input'],
              ["struct S<'a> { isi: &'a str }", 'Struct yang menyimpan reference'],
            ]}
          />
        </Section>

        <Section title="Konversi, operator, dan I/O">
          <Tabel
            head={['Bentuk', 'Arti']}
            rows={[
              ['`impl From<A> for B`', 'Konversi yang selalu berhasil; memberi `Into` gratis'],
              ['`B::from(a)` / `a.into()`', 'Dua cara memanggil konversi yang sama'],
              ['`impl TryFrom<A> for B { type Error = E; }`', 'Konversi yang bisa gagal; `?` tetap bekerja'],
              [
                '`impl fmt::Display for T`',
                'Cetak rapi untuk manusia; pakai `f.pad` agar lebar `{:>8}` dihormati',
              ],
              ['`impl Add for T { type Output = T; }`', 'Membebani `+`; pasangannya `AddAssign` untuk `+=`'],
              ['`impl Index<usize> for T`', 'Membebani `t[i]`; harus selalu berhasil atau panic'],
              ['`io::stdin().read_line(&mut s)`', 'Baca satu baris; isi `s` ditambah, bukan diganti'],
              ['`s.trim().parse::<i32>()`', 'Buang newline lalu ubah teks jadi angka'],
              ['`println!("{:.2}", x)`', 'Pengatur format: `:<` kiri, `:>` kanan, `:^` tengah, `:0` isi nol'],
              ['`eprintln!(..)` / `ExitCode`', 'Pesan galat ke stderr; kode keluar 0/1 untuk shell dan CI'],
              ['`assert_eq!` / `debug_assert!`', 'Hentikan program saat asumsi salah; versi `debug_` hilang di rilis'],
            ]}
          />
        </Section>

        <Section title="HTTP dengan axum dan reqwest">
          <Tabel
            head={['Bentuk', 'Arti']}
            rows={[
              ['`Router::new().route("/a", get(h))`', 'Daftar rute; `get(h).post(h2)` untuk dua method satu path'],
              ['`route("/bab/{slug}", ..)`', 'Parameter path; axum 0.8 memakai `{slug}`, bukan `:slug`'],
              ['`Path<String>` / `Query<T>`', 'Extractor path dan query string (`T: Deserialize`)'],
              ['`Json<T>`', 'Body JSON; harus argumen terakhir karena memakan body'],
              ['`State<T>` + `.with_state(s)`', 'Data bersama; `T` wajib `Clone + Send + Sync + \'static`'],
              ['`Arc<Mutex<Vec<T>>>`', 'State yang bisa ditulis; jangan tahan guard saat `.await`'],
              ['`Result<T, E>` dengan `E: IntoResponse`', 'Galat jadi respons HTTP tanpa `match` di handler'],
              ['`.with_graceful_shutdown(fut)`', 'Berhenti menerima koneksi baru saat `fut` selesai'],
              ['`reqwest::Client::builder()`', 'Satu klien dengan timeout dan connection pool untuk semua panggilan'],
            ]}
          />
        </Section>

        <Section title="Pesan error compiler yang sering muncul">
          <Tabel
            head={['Kode', 'Pesan', 'Perbaikan cepat']}
            rows={[
              [
                '`E0382`',
                'borrow of moved value',
                'Pakai `&` saat meneruskan, atau `.clone()` bila memang perlu salinan',
              ],
              [
                '`E0502`',
                'cannot borrow as mutable because it is also borrowed as immutable',
                'Selesaikan pemakaian reference immutable lebih dulu, atau kumpulkan hasilnya',
              ],
              [
                '`E0499`',
                'cannot borrow as mutable more than once',
                'Batasi scope pinjaman dengan blok `{}`',
              ],
              [
                '`E0596`',
                'cannot borrow as mutable, as it is not declared as mutable',
                'Tambahkan `mut` pada binding atau parameter',
              ],
              [
                '`E0308`',
                'mismatched types',
                'Cek tipe kembalian cabang `if`/`match` dan apakah ada titik koma berlebih',
              ],
              [
                '`E0277`',
                'trait bound not satisfied',
                'Tambahkan `#[derive(...)]` atau implementasikan trait yang diminta',
              ],
              [
                '`E0425`',
                'cannot find value in this scope',
                'Cek ejaan, `use`, dan `pub` pada modul',
              ],
              [
                '`E0599`',
                'no method named ... found',
                'Impor trait yang menyediakan method, misalnya `use std::io::Write;`',
              ],
              [
                '`E0515`',
                'cannot return reference to local variable',
                'Kembalikan nilai milik sendiri (`String`, `Vec`) alih-alih reference',
              ],
            ]}
          />
        </Section>

        <Section title="Alur kerja yang disarankan">
          <ol>
            <li>
              <code>cargo new</code> → tulis kode kecil → <code>cargo check</code> terus-menerus.
            </li>
            <li>
              Saat error muncul, baca **baris pertama** dan **saran help**; biasanya solusinya ada di
              sana.
            </li>
            <li>
              Sebelum commit: <code>cargo fmt</code>, <code>cargo clippy</code>,{' '}
              <code>cargo test</code>.
            </li>
            <li>
              Bila bingung soal ownership, gambar dulu siapa pemilik data dan siapa yang meminjam.
            </li>
          </ol>
        </Section>
      </div>
    </article>
  )
}
