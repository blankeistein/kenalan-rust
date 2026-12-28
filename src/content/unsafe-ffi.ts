import type { Chapter } from './types'

export const chUnsafeFfi: Chapter = {
  number: 17,
  slug: 'unsafe-ffi',
  title: 'unsafe dan FFI',
  subtitle: 'Pintu darurat berlabel: kapan boleh dibuka, dan siapa yang bertanggung jawab.',
  summary:
    'Lima hal yang butuh unsafe, raw pointer, extern C, repr(C), pola pembungkus aman, dan cara mengenali undefined behavior.',
  minutes: 32,
  level: 'Veteran',
  goals: [
    'Menjelaskan lima kemampuan yang diberikan `unsafe` dan yang tidak.',
    'Membuat dan membaca raw pointer dengan benar.',
    'Memanggil fungsi C lewat `extern "C"` dan menyiapkan `#[repr(C)]`.',
    'Membungkus kode unsafe dalam API aman yang menjaga invariannya.',
  ],
  blocks: [
    { kind: 'h', text: 'Kenapa ini penting' },
    {
      kind: 'p',
      text: '`unsafe` bukan tombol untuk "mematikan pemeriksaan Rust". Ia seperti **pintu darurat berlabel**: ada situasi yang memang hanya bisa lewat pintu itu — memanggil pustaka C, berbagi memori dengan perangkat keras, membuat struktur data yang tidak bisa dijelaskan borrow checker. Yang berubah hanya satu hal: **kamu** yang sekarang bertanggung jawab atas aturan yang biasanya dijaga compiler.',
    },
    {
      kind: 'p',
      text: 'Kunci istilahnya adalah *soundness*: sebuah API aman boleh memakai `unsafe` di dalamnya, asalkan **pemanggil** tidak mungkin memicunya melakukan undefined behavior. Kalau kamu tidak bisa menjamin itu, fungsinya juga harus `unsafe`.',
    },
    {
      kind: 'table',
      head: ['Boleh dilakukan di dalam unsafe', 'Tidak berubah'],
      rows: [
        ['Membaca/menulis lewat raw pointer', 'Tipe tetap dicek'],
        ['Memanggil `unsafe fn` atau fungsi C', 'Borrow checker tetap berjalan'],
        ['Mengakses isi `union`', 'Move/ownership tetap berlaku'],
        ['Mengubah variabel `static mut`', 'Trait bound tetap diperiksa'],
        ['Mengimplementasikan unsafe trait (`Send`/`Sync`)', 'Lifetime tetap diperiksa'],
      ],
    },
    {
      kind: 'callout',
      tone: 'warn',
      title: 'unsafe tidak mematikan borrow checker',
      text: 'Banyak pemula mengira `unsafe { }` seperti "matikan semua peringatan". Salah. Yang berubah hanya lima hal di tabel atas. Kesalahan borrow, lifetime, atau tipe tetap ditolak saat kompilasi.',
    },
    { kind: 'h', text: 'Raw pointer: `*const T` dan `*mut T`' },
    {
      kind: 'p',
      text: 'Referensi biasa selalu valid dan tidak bisa null. Raw pointer tidak menjanjikan apa pun: bisa null, bisa menunjuk memori yang sudah dibebaskan, bisa menunjuk ke tengah struktur. Itulah sebabnya membuat pointer boleh dilakukan di luar `unsafe`, tetapi **membacanya** wajib di dalam `unsafe`.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    let mut nilai = 10;

    let p: *mut i32 = &mut nilai; // membuat pointer: aman
    println!("alamat = {p:p}");

    unsafe {
        *p += 5; // menulis lewat pointer: butuh unsafe
    }

    println!("nilai = {nilai}");
}`,
      output: `nilai = 15`,
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'Aritmetika pointer pada slice',
      code: `fn main() {
    let data = [10, 20, 30];
    let p = data.as_ptr();

    unsafe {
        for i in 0..3 {
            println!("data[{i}] = {}", *p.add(i));
        }
    }
}`,
      output: `data[0] = 10
data[1] = 20
data[2] = 30`,
    },
    {
      kind: 'p',
      text: '`p.add(i)` bergeser sebesar `i * size_of::<i32>()` byte, bukan `i` byte. Kalau melewati batas alokasi, hasilnya undefined behavior — bukan panic, bukan error kompilasi, tetapi program yang bisa berperilaku apa saja.',
    },
    { kind: 'h', text: 'Memanggil kode C: `extern "C"`' },
    {
      kind: 'p',
      text: 'Semua program di Linux/macOS/Windows akhirnya memanggil pustaka C. Rust bisa memanggilnya langsung: deklarasikan tanda tangannya di blok `extern "C"`, lalu panggil di dalam `unsafe` (sejak edition 2024 bloknya wajib ditulis `unsafe extern "C"`; di kode lama kamu masih akan melihat `extern "C"` saja). Jalankan contoh ini dengan `cargo run`, karena editor di aplikasi ini tidak bisa memanggil sebagian besar fungsi C.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `unsafe extern "C" {
    fn abs(input: i32) -> i32;
    fn sqrt(x: f64) -> f64;
}

fn main() {
    unsafe {
        println!("abs(-7) = {}", abs(-7));
        println!("sqrt(81) = {}", sqrt(81.0));
    }
}`,
      output: `abs(-7) = 7
sqrt(81) = 9`,
    },
    {
      kind: 'p',
      text: 'Deklarasi itu tidak memeriksa apa pun. Kalau tanda tangannya salah (misalnya `abs` dideklarasikan mengembalikan `i64`), compiler tetap setuju dan programnya rusak di runtime. Inilah alasan FFI dianggap pekerjaan tingkat lanjut.',
    },
    { kind: 'h', text: 'repr(C): susunan memori yang disepakati' },
    {
      kind: 'p',
      text: 'Rust bebas menyusun ulang field struct, sedangkan C tidak. Untuk struct yang menyeberang batas FFI, pakai `#[repr(C)]` agar susunannya sama dengan yang diharapkan C. Tanpa itu, dua sisi bisa membaca byte yang berbeda untuk field yang sama.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `#[repr(C)]
struct Titik {
    x: f64,
    y: f64,
}

fn main() {
    let t = Titik { x: 1.5, y: 2.5 };
    println!("ukuran = {} byte", std::mem::size_of::<Titik>());
    println!("({}, {})", t.x, t.y);
}`,
      output: `ukuran = 16 byte
(1.5, 2.5)`,
    },
    {
      kind: 'callout',
      tone: 'warn',
      title: 'Jangan pakai transmute untuk iseng',
      text: '`std::mem::transmute` mengubah bit dari satu tipe ke tipe lain tanpa pemeriksaan. Ia hampir selalu bisa diganti dengan cara aman (`as`, `from_bits`, `TryFrom`). Memakai `transmute` untuk tipe yang ukurannya berbeda langsung gagal kompilasi, dan untuk tipe yang ukurannya sama bisa menghasilkan nilai tidak valid — undefined behavior sejak baris pertama.',
    },
    { kind: 'h', text: 'Pola emas: unsafe kecil, pembungkus aman' },
    {
      kind: 'p',
      text: 'Tulis blok `unsafe` sekecil mungkin, pastikan invariannya dengan pemeriksaan biasa, lalu ekspos fungsi **aman**. Pemanggil tidak perlu tahu ada `unsafe` di dalamnya, dan komentar `SAFETY:` menjelaskan mengapa blok itu benar.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'Pembungkus aman untuk irisan',
      code: `/// Mengambil potongan byte dengan pemeriksaan batas.
fn potong(data: &[u8], awal: usize, panjang: usize) -> &[u8] {
    assert!(awal + panjang <= data.len(), "di luar batas");

    // SAFETY: assert di atas menjamin awal + panjang <= len, jadi
    // rentang memori yang ditunjuk selalu bagian dari irisan data.
    unsafe { std::slice::from_raw_parts(data.as_ptr().add(awal), panjang) }
}

fn main() {
    let data = b"halo dunia";
    let bagian = potong(data, 0, 4);
    println!("{:?}", std::str::from_utf8(bagian).unwrap());
}`,
      output: `"halo"`,
    },
    {
      kind: 'p',
      text: 'Perhatikan: fungsinya **aman** karena satu-satunya jalur berbahaya sudah ditutup oleh `assert!`. Kalau `assert!` dihapus dan pemanggil memberi `panjang` terlalu besar, fungsinya tidak lagi sound. Invarian itulah kontraknya.',
    },
    {
      kind: 'callout',
      tone: 'info',
      title: 'Miri: pemeriksa undefined behavior',
      text: 'Editor di aplikasi ini menjalankan Miri, interpreter Rust yang melacak akses memori. Kode dengan pointer menggantung, pembacaan di luar batas, atau data tidak terinisialisasi akan dilaporkan sebagai error Miri meski `rustc` menerimanya. Biasakan mengujinya di sana sebelum memakai `unsafe` di proyek nyata.',
    },
    {
      kind: 'p',
      text: 'Contoh undefined behavior yang paling sering: mengembalikan pointer ke variabel lokal, membaca setelah `drop`, membuat dua `&mut` ke data yang sama, dan membaca memori yang belum diinisialisasi. Tidak satu pun akan ditolak compiler bila dibungkus `unsafe`.',
    },
    { kind: 'h', text: 'Kapan unsafe benar-benar perlu' },
    {
      kind: 'table',
      head: ['Kebutuhan', 'Alternatif aman lebih dulu'],
      rows: [
        ['Memanggil pustaka C', 'Cari crate pembungkus yang sudah teruji'],
        ['Struktur data dengan pointer internal', 'Coba `Vec`, `HashMap`, `Rc`, `RefCell`, arena crate'],
        ['Akses memori perangkat', 'Crate `volatile`, `embedded-hal`'],
        ['Optimasi mikro', 'Ukur dulu; biasanya tidak perlu'],
        ['Implementasi `Send`/`Sync`', 'Pastikan benar-benar thread-safe, atau jangan'],
      ],
    },
    {
      kind: 'exercise',
      title: 'Latihan 1 — Jumlahkan lewat pointer',
      prompt:
        'Tulis `fn jumlah(data: &[i32]) -> i32` yang menjumlahkan elemen memakai `as_ptr` dan aritmetika pointer di dalam satu blok `unsafe`, dengan komentar `SAFETY:` yang menjelaskan mengapa batasnya aman. Uji dengan `&[1, 2, 3, 4]`.',
      lang: 'rust',
      solution: `fn jumlah(data: &[i32]) -> i32 {
    let p = data.as_ptr();
    let mut total = 0;

    // SAFETY: indeks i selalu < data.len(), jadi p.add(i) tetap di dalam alokasi.
    unsafe {
        for i in 0..data.len() {
            total += *p.add(i);
        }
    }
    total
}

fn main() {
    println!("{}", jumlah(&[1, 2, 3, 4]));
}`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 2 — Bungkus fungsi C',
      prompt:
        'Deklarasikan `fn strlen(s: *const std::os::raw::c_char) -> usize;` di blok `unsafe extern "C"`, lalu buat fungsi aman `fn panjang(teks: &str) -> usize` yang memanggilnya dengan `CString`. Uji dengan "halo". Kalau memakai editor aplikasi ini, tulis `extern "C"` tanpa `unsafe` di depannya.',
      lang: 'rust',
      solution: `use std::ffi::CString;
use std::os::raw::c_char;

unsafe extern "C" {
    fn strlen(s: *const c_char) -> usize;
}

fn panjang(teks: &str) -> usize {
    let c = CString::new(teks).expect("teks tidak boleh berisi nul");
    // SAFETY: c hidup selama pemanggilan dan selalu diakhiri byte nul,
    // sesuai kontrak strlen.
    unsafe { strlen(c.as_ptr()) }
}

fn main() {
    println!("{}", panjang("halo"));
}`,
    },
  ],
  quiz: [
    {
      q: 'Apa yang diberikan `unsafe`?',
      options: [
        'Mematikan borrow checker untuk seluruh isi blok',
        'Izin untuk lima operasi tambahan, dengan tanggung jawab di tanganmu',
        'Membuat compiler melewati pemeriksaan tipe dan lifetime',
        'Menjalankan kode tanpa optimasi supaya perilakunya pasti',
      ],
      answer: 1,
      explain:
        'Hanya lima kemampuan (pointer, unsafe fn, union, static mut, unsafe trait). Pemeriksaan tipe, borrow, dan lifetime tetap berjalan.',
    },
    {
      q: 'Kapan raw pointer boleh dibuat tanpa `unsafe`?',
      options: [
        'Tidak pernah, karena raw pointer selalu berbahaya',
        'Membuatnya selalu boleh; membaca lewat pointer itu yang butuh `unsafe`',
        'Hanya kalau datanya bertipe `Copy` dan ada di stack',
        'Hanya kalau pointernya dibuat dari `Box::into_raw`',
      ],
      answer: 1,
      explain:
        'Pembuatan pointer aman. Yang berbahaya adalah dereference karena pointer bisa null, menggantung, atau di luar batas.',
    },
    {
      q: 'Kenapa struct yang menyeberang batas FFI butuh `#[repr(C)]`?',
      options: [
        'Agar ukuran struct-nya sekecil mungkin di memori',
        'Agar susunan field-nya sama dengan yang diharapkan C',
        'Agar struct-nya dibebaskan oleh C, bukan oleh Rust',
        'Agar field-nya bisa diakses tanpa blok `unsafe`',
      ],
      answer: 1,
      explain:
        'Rust bebas menyusun ulang field. `repr(C)` memaksa susunan sesuai aturan C sehingga kedua sisi membaca byte yang sama.',
    },
    {
      q: 'Apa syarat sebuah fungsi pembungkus bisa dianggap aman (sound)?',
      options: [
        'Seluruh isi fungsinya berada di dalam satu blok `unsafe`',
        'Tidak ada pemanggilan dari kode aman yang bisa memicu undefined behavior',
        'Fungsinya sudah lulus `cargo clippy` tanpa peringatan',
        'Fungsinya tidak menerima ataupun mengembalikan pointer',
      ],
      answer: 1,
      explain:
        'Pemanggil tidak boleh bisa memicu undefined behavior. Karena itu setiap prasyarat unsafe harus diperiksa atau dijamin oleh tipe.',
    },
    {
      q: 'Apa yang akan dilaporkan Miri tetapi tidak oleh `rustc`?',
      options: [
        'Variabel yang dideklarasikan tetapi tidak pernah dipakai',
        'Pembacaan di luar batas alokasi',
        'Fungsi `unsafe` yang tidak punya komentar SAFETY',
        'Dependency dengan celah keamanan yang sudah diketahui',
      ],
      answer: 1,
      explain:
        'Miri menjalankan program dan memeriksa akses memori, sehingga undefined behavior yang tidak terlihat saat kompilasi bisa ditangkap.',
    },
    {
      q: 'Apa yang salah dari `std::mem::transmute`?',
      options: [
        'Ia menyalin data dua kali sehingga lambat untuk struct besar',
        'Ia tidak memeriksa apakah nilai hasilnya sah',
        'Ia hanya tersedia di toolchain nightly',
        'Ia panic kalau ukuran kedua tipenya berbeda',
      ],
      answer: 1,
      explain:
        '`transmute` mengubah bit tanpa pemeriksaan. Untuk hampir semua kebutuhan ada cara aman seperti `as`, `from_bits`, atau `TryFrom`.',
    },
  ],
}
