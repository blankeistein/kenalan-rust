import type { Chapter } from './types'

export const ch04: Chapter = {
  number: 4,
  slug: 'ownership',
  title: 'Ownership, Borrowing, dan Slice',
  subtitle: 'Konsep inti Rust: siapa memiliki data, siapa boleh meminjamnya, dan selama apa.',
  summary: 'Aturan ownership, move vs clone, Copy, reference &mut, aturan aliasing, dan slice.',
  minutes: 40,
  level: 'Menengah',
  goals: [
    'Menyebutkan tiga aturan ownership dan menerapkannya membaca kode.',
    'Membedakan move, clone, dan Copy.',
    'Memakai reference immutable dan mutable sesuai aturan peminjaman.',
    'Menggunakan slice `&str` dan `&[T]` alih-alih menyalin data.',
  ],
  blocks: [
    {
      kind: 'p',
      text: 'Ownership adalah cara Rust mengelola memori tanpa garbage collector. Compiler melacak pemilik setiap nilai; ketika pemilik keluar dari scope, memorinya dibebaskan otomatis. Karena pemeriksaan dilakukan saat kompilasi, tidak ada biaya runtime.',
    },
    {
      kind: 'h',
      text: 'Tiga aturan ownership',
    },
    {
      kind: 'ol',
      items: [
        'Setiap nilai di Rust punya satu variabel yang menjadi **pemilik** (owner).',
        'Hanya boleh ada satu pemilik pada satu waktu.',
        'Ketika pemilik keluar dari scope, nilainya dibuang (drop).',
      ],
    },
    { kind: 'h', text: 'Stack dan heap' },
    {
      kind: 'p',
      text: 'Data berukuran tetap dan diketahui saat kompilasi disimpan di stack. Data yang ukurannya bisa berubah (seperti isi `String`) disimpan di heap, sementara stack hanya menyimpan pointer, panjang, dan kapasitas. Menyalin struct `String` berarti menyalin ketiga angka itu, bukan isi heap-nya.',
    },
    {
      kind: 'h',
      text: 'Move',
    },
    {
      kind: 'p',
      text: 'Menugaskan `String` ke variabel lain memindahkan kepemilikan. Variabel lama tidak bisa dipakai lagi — ini mencegah dua pemilik membebaskan memori yang sama dua kali (double free).',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    let s1 = String::from("halo");
    let s2 = s1; // kepemilikan pindah ke s2

    println!("s2 = {s2}");
    // println!("s1 = {s1}"); // error[E0382]: borrow of moved value: \`s1\`
}`,
      output: `s2 = halo`,
    },
    {
      kind: 'code',
      lang: 'text',
      title: 'Pesan compiler (dipotong)',
      code: `error[E0382]: borrow of moved value: \`s1\`
 --> src/main.rs:6:24
  |
2 |     let s1 = String::from("halo");
  |         -- move occurs because \`s1\` has type \`String\`, which does not implement the \`Copy\` trait
3 |     let s2 = s1;
  |              -- value moved here
...
6 |     println!("s1 = {s1}");
  |                      ^^ value borrowed here after move
  |
help: consider cloning the value if the performance cost is acceptable
  |
3 |     let s2 = s1.clone();
  |                 ++++++++`,
    },
    {
      kind: 'p',
      text: 'Jika ingin dua salinan utuh, gunakan `.clone()`. Ini menyalin isi heap, jadi biayanya proporsional terhadap besar data — pakai dengan sadar.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    let s1 = String::from("halo");
    let s2 = s1.clone();

    println!("s1 = {s1}, s2 = {s2}");
}`,
      output: `s1 = halo, s2 = halo`,
    },
    { kind: 'h', text: 'Tipe Copy' },
    {
      kind: 'p',
      text: 'Tipe sederhana yang seluruh isinya ada di stack — angka, `bool`, `char`, tuple dari tipe Copy, array dari tipe Copy — mengimplementasikan trait `Copy`. Menyalinnya tidak memindahkan apa pun karena salinan itu benar-benar mandiri.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    let a = 5;
    let b = a; // a disalin, bukan dipindah
    println!("a = {a}, b = {b}");

    let t1 = (1, true, 'x');
    let t2 = t1;
    println!("t1 = {t1:?}, t2 = {t2:?}");

    // String TIDAK Copy, jadi ini akan error:
    // let s2 = s1;
}`,
      output: `a = 5, b = 5
t1 = (1, true, 'x'), t2 = (1, true, 'x')`,
    },
    {
      kind: 'table',
      head: ['Jenis', 'Contoh', 'Perilaku saat ditugaskan'],
      rows: [
        ['Copy', '`i32`, `bool`, `char`, `&T`', 'Disalin, kedua variabel tetap valid'],
        ['Non-Copy', '`String`, `Vec<T>`, `Box<T>`', 'Dipindah (move), variabel lama tidak valid'],
      ],
    },
    { kind: 'h', text: 'Fungsi dan kepemilikan' },
    {
      kind: 'p',
      text: 'Melewatkan nilai ke fungsi mengikuti aturan yang sama: tipe non-Copy dipindah, sehingga fungsi pemanggil kehilangan akses kecuali nilainya dikembalikan.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn pakai(teks: String) -> usize {
    teks.len()
}

fn serahkan_kembali(teks: String) -> String {
    println!("diproses: {teks}");
    teks
}

fn main() {
    let nama = String::from("Budi");

    let panjang = pakai(nama);
    println!("panjang = {panjang}");
    // println!("{nama}"); // error: nama sudah dipindah ke pakai()

    let nama = serahkan_kembali(String::from("Sari"));
    println!("masih bisa dipakai: {nama}");
}`,
      output: `panjang = 4
diproses: Sari
masih bisa dipakai: Sari`,
    },
    {
      kind: 'callout',
      tone: 'info',
      title: 'Kenapa tidak selalu mengembalikan nilai',
      text: 'Pola mengembalikan nilai itu merepotkan. Solusinya adalah **reference**: meminjamkan data tanpa memindahkan kepemilikan.',
    },
    { kind: 'h', text: 'Reference dan borrowing' },
    {
      kind: 'p',
      text: 'Tanda `&` membuat reference: penunjuk ke nilai milik orang lain. Meminjam tidak mengubah kepemilikan, jadi pemilik tetap bisa memakai nilainya setelah pinjaman selesai.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn hitung_kata(teks: &str) -> usize {
    teks.split_whitespace().count()
}

fn main() {
    let kalimat = String::from("belajar rust itu menyenangkan");
    let jumlah = hitung_kata(&kalimat);

    println!("jumlah kata = {jumlah}");
    println!("kalimat tetap milik main: {kalimat}");
}`,
      output: `jumlah kata = 4
kalimat tetap milik main: belajar rust itu menyenangkan`,
    },
    {
      kind: 'p',
      text: 'Reference mutable `&mut T` mengizinkan perubahan isi yang dipinjam. Aturan pentingnya: pada satu waktu kamu boleh punya **banyak** `&T` **atau** **satu** `&mut T`, tidak keduanya. Aturan ini menghapus data race pada level tipe.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn tambah_seru(teks: &mut String) {
    teks.push('!');
}

fn main() {
    let mut pesan = String::from("selamat datang");
    tambah_seru(&mut pesan);
    tambah_seru(&mut pesan);
    println!("{pesan}");
}`,
      output: `selamat datang!!`,
    },
    {
      kind: 'code',
      lang: 'text',
      title: 'Dua pinjaman yang bertabrakan',
      code: `fn main() {
    let mut data = vec![1, 2, 3];

    let a = &data;
    let b = &mut data; // error[E0502]

    println!("{a:?} {b:?}");
}

// error[E0502]: cannot borrow \`data\` as mutable
// because it is also borrowed as immutable`,
    },
    {
      kind: 'p',
      text: 'Pemeriksaan ini mengikuti **Non-Lexical Lifetimes (NLL)**: pinjaman berakhir pada pemakaian terakhirnya, bukan pada akhir blok. Karena itu kode berikut sah:',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    let mut data = vec![1, 2, 3];

    let a = &data;
    println!("sebelum: {a:?}"); // pinjaman a selesai di sini

    let b = &mut data; // boleh, a sudah tidak dipakai
    b.push(4);
    println!("sesudah: {b:?}");
}`,
      output: `sebelum: [1, 2, 3]
sesudah: [1, 2, 3, 4]`,
    },
    {
      kind: 'callout',
      tone: 'warn',
      title: 'Reference tidak boleh menggantung',
      text: 'Rust menolak mengembalikan reference ke variabel lokal yang akan dibuang. Compiler mencegah dangling pointer sepenuhnya, bukan sekadar memperingatkan.',
    },
    { kind: 'h', text: 'Slice' },
    {
      kind: 'p',
      text: 'Slice adalah "jendela" ke bagian dari koleksi, terdiri dari pointer dan panjang. Tipe `&str` adalah slice string, `&[T]` adalah slice array atau `Vec<T>`.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn kata_pertama(kalimat: &str) -> &str {
    match kalimat.find(' ') {
        Some(pos) => &kalimat[..pos],
        None => kalimat,
    }
}

fn main() {
    let kalimat = String::from("Rust membuat kode aman");

    let pertama = kata_pertama(&kalimat);
    println!("kata pertama: {pertama}");

    let angka = vec![10, 20, 30, 40, 50];
    let tengah = &angka[1..4];
    println!("slice: {tengah:?}, jumlah: {}", tengah.iter().sum::<i32>());
}`,
      output: `kata pertama: Rust
slice: [20, 30, 40], jumlah: 90`,
    },
    {
      kind: 'p',
      text: 'Karena parameter `&str` menerima reference ke `String` maupun literal string, fungsi seperti `kata_pertama` lebih fleksibel daripada menerima `String`. Ini alasan dokumentasi Rust menganjurkan `&str` untuk parameter baca-saja.',
    },
    {
      kind: 'exercise',
      title: 'Latihan 4 — Hitung vokal tanpa menyalin',
      prompt:
        'Tulis fungsi `hitung_vokal(teks: &str) -> usize` yang menghitung huruf vokal (a, i, u, e, o, huruf besar dan kecil). Panggil dengan `String` milik `main` dan pastikan `main` masih bisa memakai string itu sesudahnya.',
      lang: 'rust',
      solution: `fn hitung_vokal(teks: &str) -> usize {
    teks.chars()
        .filter(|c| "aiueoAIUEO".contains(*c))
        .count()
}

fn main() {
    let kalimat = String::from("Belajar Rust Itu Asyik");
    println!("vokal: {}", hitung_vokal(&kalimat));
    println!("masih bisa dipakai: {kalimat}");
}`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 2 — Pinjam, jangan pindah',
      prompt:
        'Fungsi `fn panjang(teks: String) -> usize` membuat `teks` berpindah sehingga pemanggil tidak bisa memakainya lagi. Ubah tanda tangannya supaya pemanggil tetap bisa memakai `String`-nya, lalu jelaskan bedanya.',
      lang: 'rust',
      solution: `fn panjang(teks: &str) -> usize {
    teks.chars().count()
}

fn main() {
    let pesan = String::from("halo rust");
    let n = panjang(&pesan);
    println!("{n} karakter di \\"{pesan}\\"");
}

// Versi &str meminjam, jadi kepemilikan String tetap di main
// dan nilainya masih bisa dipakai setelah pemanggilan.`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 3 — Mengembalikan slice dari sebuah String',
      prompt:
        'Tulis `fn pertama_kata(teks: &str) -> &str` yang mengembalikan kata pertama tanpa menyalin data. Panggil dengan `String` milik `main`, cetak kata itu beserta panjangnya, lalu cetak `String` aslinya untuk membuktikan nilainya tidak dipindahkan.',
      lang: 'rust',
      solution: `fn pertama_kata(teks: &str) -> &str {
    teks.split_whitespace().next().unwrap_or("")
}

fn main() {
    let kalimat = String::from("ownership membuat Rust aman");
    let kata = pertama_kata(&kalimat);      // hanya meminjam
    println!("{kata} ({} huruf)", kata.len());
    println!("aslinya: {kalimat}");         // masih boleh dipakai
}`,
    },
  ],
  quiz: [
    {
      q: 'Apa yang terjadi pada `let b = a;` ketika `a` bertipe `String`?',
      options: [
        'Isi string disalin',
        'Kepemilikan pindah ke `b`, `a` tidak valid lagi',
        'Terjadi error kompilasi',
        'Keduanya menjadi referensi yang sama',
      ],
      answer: 1,
      explain:
        '`String` tidak Copy, sehingga penugasan memindahkan kepemilikan. Memakai `a` sesudahnya menghasilkan error E0382.',
    },
    {
      q: 'Berapa banyak reference mutable yang boleh aktif pada satu nilai secara bersamaan?',
      options: ['Tak terbatas', 'Dua', 'Satu', 'Bergantung tipe data'],
      answer: 2,
      explain:
        'Aturan aliasing: banyak `&T` atau tepat satu `&mut T` pada satu waktu. Ini mencegah mutasi bersamaan yang tidak terkendali.',
    },
    {
      q: 'Apa keuntungan menerima parameter `&str` dibanding `String`?',
      options: [
        'Lebih cepat karena menghindari kompilasi',
        'Menerima `String`, literal, dan slice tanpa memindahkan kepemilikan',
        'Bisa diubah isinya',
        'Tidak ada bedanya',
      ],
      answer: 1,
      explain:
        '`&str` adalah slice string, jadi fungsi bisa dipanggil dengan `&String` (lewat deref coercion) maupun literal, tanpa mengambil alih kepemilikan.',
    },
    {
      q: 'Tipe mana yang mengimplementasikan `Copy`?',
      options: ['`String`', '`Vec<i32>`', '`i32`', '`Box<str>`'],
      answer: 2,
      explain:
        'Tipe yang seluruh datanya ada di stack dan tidak memiliki sumber daya heap bisa Copy. `i32` termasuk; `String`, `Vec`, dan `Box` tidak.',
    },
    {
      q: 'Kenapa `fn ambil() -> &String { let s = String::new(); &s }` ditolak?',
      options: [
        'Karena `&String` bukan tipe valid',
        'Karena `s` dibuang di akhir fungsi sehingga reference akan menggantung',
        'Karena fungsi harus `pub`',
        'Karena `String::new()` tidak bisa dipinjam',
      ],
      answer: 1,
      explain:
        'Mengembalikan reference ke data lokal menghasilkan reference menggantung. Rust menolaknya saat kompilasi (E0106/E0515).',
    },
    {
      q: 'Apa yang terjadi pada variabel pemilik setelah nilainya dipindahkan?',
      options: [
        'Variabel itu tidak bisa dipakai lagi, dan compiler menolaknya',
        'Nilainya menjadi 0',
        'Variabel itu otomatis dihapus dari memori',
        'Compiler membuat salinan baru di belakang layar',
      ],
      answer: 0,
      explain:
        'Pemindahan mengalihkan kepemilikan; memakai pemilik lama adalah error "value borrowed here after move".',
    },
  ],
}
