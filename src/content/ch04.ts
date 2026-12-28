import type { Chapter } from './types'

export const ch04: Chapter = {
  number: 4,
  slug: 'ownership',
  title: 'Ownership, Borrowing, dan Slice',
  subtitle: 'Konsep inti Rust: siapa memiliki data, siapa boleh meminjamnya, dan selama apa.',
  summary: 'Aturan ownership, move vs clone, Copy, reference &mut, aturan aliasing, dan slice.',
  minutes: 55,
  level: 'Menengah',
  goals: [
    'Menyebutkan tiga aturan ownership dan menerapkannya membaca kode.',
    'Membedakan move, clone, dan Copy.',
    'Memakai reference immutable dan mutable sesuai aturan peminjaman.',
    'Menggunakan slice `&str` dan `&[T]` alih-alih menyalin data.',
    'Memilih antara memindah, meminjam, dan menyalin, serta memperbaiki error ownership yang umum.',
  ],
  blocks: [
    {
      kind: 'p',
      text: 'Bayangkan kamu punya satu buku catatan. Kamu bisa **memberikannya** ke teman: buku itu jadi miliknya, dan kamu tidak bisa menulis di sana lagi. Kamu bisa **meminjamkannya**: teman membaca sebentar, lalu buku kembali kepadamu. Atau kamu bisa **memfotokopinya**: masing-masing punya buku sendiri, tetapi fotokopi butuh waktu dan kertas. Seluruh bab ini hanya tentang tiga pilihan itu: move, borrow, dan clone.',
    },
    {
      kind: 'p',
      text: 'Kenapa Rust merepotkan diri dengan aturan ini? Setiap program harus mengembalikan memori yang sudah tidak dipakai. Di C, programmer yang melakukannya, dan lupa sekali saja berarti memori bocor atau dipakai setelah dibebaskan. Di Java, Go, dan Python ada garbage collector yang berkeliling mencari memori menganggur, dengan ongkos kerja tambahan saat program berjalan. Rust mengambil jalan ketiga: aturannya cukup ketat sehingga compiler tahu persis di baris mana setiap nilai boleh dibuang.',
    },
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
    {
      kind: 'p',
      text: 'Scope adalah wilayah berlakunya sebuah variabel, biasanya dari `let` sampai kurung kurawal penutup bloknya. Di kurung kurawal itulah aturan ketiga bekerja: Rust menyisipkan pembersihan untukmu, tanpa `free` dan tanpa menunggu siapa pun.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    let luar = String::from("luar");

    {
        let dalam = String::from("dalam");
        println!("{luar} dan {dalam}");
    } // dalam dibuang di sini, memorinya langsung kembali

    println!("{luar} masih ada");
    // println!("{dalam}"); // error[E0425]: cannot find value \`dalam\` in this scope
} // luar dibuang di sini`,
      output: `luar dan dalam
luar masih ada`,
    },
    { kind: 'h', text: 'Stack dan heap' },
    {
      kind: 'p',
      text: 'Data berukuran tetap dan diketahui saat kompilasi disimpan di stack. Data yang ukurannya bisa berubah (seperti isi `String`) disimpan di heap, sementara stack hanya menyimpan pointer, panjang, dan kapasitas. Menyalin struct `String` berarti menyalin ketiga angka itu, bukan isi heap-nya. Gambar berikut menjelaskan hampir semua perilaku di bab ini, jadi luangkan waktu untuk membacanya.',
    },
    {
      kind: 'code',
      lang: 'text',
      title: 'Memori sebelum dan sesudah s2 = s1',
      code: `let s1 = String::from("halo");

      stack                 heap
  s1  ┌───────────┐         ┌───┬───┬───┬───┐
      │ pointer ──┼───────► │ h │ a │ l │ o │
      │ panjang 4 │         └───┴───┴───┴───┘
      │ kapasitas │
      └───────────┘

let s2 = s1;

  s1  (tidak berlaku lagi)
  s2  ┌───────────┐         ┌───┬───┬───┬───┐
      │ pointer ──┼───────► │ h │ a │ l │ o │   isi heap tidak bergerak
      │ panjang 4 │         └───┴───┴───┴───┘
      │ kapasitas │
      └───────────┘`,
    },
    {
      kind: 'p',
      text: 'Kalau `s1` tetap berlaku setelah `let s2 = s1;`, akan ada dua variabel yang menunjuk isi heap yang sama. Di akhir scope keduanya akan membebaskannya, dan memori yang sama dibebaskan dua kali. Rust menghindarinya dengan cara paling sederhana: variabel lama dianggap tidak berlaku.',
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
 --> src/main.rs:6:21
  |
2 |     let s1 = String::from("halo");
  |         -- move occurs because \`s1\` has type \`String\`, which does not implement the \`Copy\` trait
3 |     let s2 = s1;
  |              -- value moved here
...
6 |     println!("s1 = {s1}");
  |                     ^^ value borrowed here after move
  |
help: consider cloning the value if the performance cost is acceptable
  |
3 |     let s2 = s1.clone();
  |                ++++++++`,
    },
    {
      kind: 'p',
      text: 'Pesan ini panjang, tetapi strukturnya selalu sama. Cari tiga keterangan: di mana nilai itu **dibuat** ("move occurs because..."), di mana ia **dipindah** ("value moved here"), dan di mana kamu **memakainya lagi** ("value borrowed here after move"). Perbaikannya selalu mengubah salah satu dari tiga titik itu.',
    },
    {
      kind: 'p',
      text: 'Move tidak hanya terjadi pada `let`. Nilai juga berpindah saat dikirim ke fungsi, dikembalikan dari fungsi, dimasukkan ke `Vec` atau struct, dan saat koleksi ditelusuri dengan `for x in koleksi`. Kalau sebuah variabel "tiba-tiba hilang", salah satu dari tempat itulah penyebabnya.',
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
      text: 'Tipe sederhana yang seluruh isinya ada di stack — angka, `bool`, `char`, tuple dari tipe Copy, array dari tipe Copy — mengimplementasikan trait `Copy`. Menyalinnya tidak memindahkan apa pun karena salinan itu benar-benar mandiri: tidak ada heap yang harus dibebaskan, jadi tidak ada risiko dibebaskan dua kali. Itu sebabnya `let b = a;` pada angka terasa biasa saja, sedangkan baris yang sama pada `String` mematikan variabel lama.',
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
      text: 'Tanda `&` membuat reference: penunjuk ke nilai milik orang lain. Meminjam tidak mengubah kepemilikan, jadi pemilik tetap bisa memakai nilainya setelah pinjaman selesai. Ingat buku catatan tadi: temanmu membaca bukunya, tetapi kamu tetap pemiliknya, dan kamulah yang nanti membuangnya.',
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
      text: 'Reference mutable `&mut T` mengizinkan perubahan isi yang dipinjam. Aturan pentingnya: pada satu waktu kamu boleh punya **banyak** `&T` **atau** **satu** `&mut T`, tidak keduanya. Aturan ini menghapus data race pada level tipe. Logikanya sama dengan dokumen bersama: seratus orang boleh membaca bersamaan, tetapi begitu ada yang menyunting, pembaca lain bisa melihat isi yang setengah jadi.',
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
      text: 'Contoh di atas terlihat seperti compiler yang terlalu cerewet. Contoh berikut menunjukkan bug sungguhan yang dicegahnya. `push` bisa membuat `Vec` pindah ke tempat baru di heap karena ruang lamanya penuh. Kalau `pertama` masih menunjuk alamat lama, ia menunjuk memori yang sudah dibebaskan. Di C++ kode semacam ini lolos kompilasi dan rusak sesekali saja, di komputer pengguna.',
    },
    {
      kind: 'code',
      lang: 'text',
      title: 'Kenapa pinjaman mencegah push',
      code: `fn main() {
    let mut angka = vec![1, 2, 3];
    let pertama = &angka[0]; // meminjam isi angka
    angka.push(4);           // error[E0502]: angka mungkin pindah tempat
    println!("{pertama}");   // pinjaman masih dipakai di sini
}

// Perbaikan: salin angkanya (i32 itu Copy), jadi tidak ada pinjaman tersisa.
//     let pertama = angka[0];`,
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
      text: 'Rust menolak mengembalikan reference ke variabel lokal yang akan dibuang. Compiler mencegah dangling pointer sepenuhnya, bukan sekadar memperingatkan. Kalau sebuah fungsi membuat data baru, kembalikan datanya (`String`), bukan reference-nya (`&str`).',
    },
    { kind: 'h', text: 'Slice' },
    {
      kind: 'p',
      text: 'Slice adalah "jendela" ke bagian dari koleksi, terdiri dari pointer dan panjang. Tipe `&str` adalah slice string, `&[T]` adalah slice array atau `Vec<T>`. Karena slice adalah pinjaman, aturan yang sama berlaku: selama `pertama` masih dipakai, `kalimat` tidak boleh diubah. Bandingkan dengan menyimpan posisi sebagai angka `usize`: angka itu tetap ada walau teksnya sudah dikosongkan, dan compiler tidak bisa memperingatkanmu.',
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
    { kind: 'h', text: 'Memilih: pindah, pinjam, atau salin' },
    {
      kind: 'p',
      text: 'Saat menulis fungsi, tanyakan satu hal: **apa yang dibutuhkan fungsi ini dari datanya?** Jawabannya langsung menentukan tipe parameternya.',
    },
    {
      kind: 'table',
      head: ['Fungsi ini perlu...', 'Tipe parameter', 'Akibat bagi pemanggil'],
      rows: [
        ['hanya membaca', '`&str`, `&[T]`, `&T`', 'nilai tetap miliknya'],
        ['mengubah isi di tempat', '`&mut T`', 'nilai tetap miliknya, isinya berubah'],
        ['menyimpan atau menghabiskan nilai', '`String`, `Vec<T>`, `T`', 'nilai berpindah'],
        ['salinan mandiri', '`&T`, lalu `.clone()` di dalam', 'nilai tetap miliknya, ada biaya salin'],
      ],
    },
    {
      kind: 'p',
      text: 'Urutan kebiasaan yang baik: mulai dari pinjaman `&`, naik ke `&mut` kalau memang harus mengubah, ambil kepemilikan kalau nilainya akan disimpan. `.clone()` bukan dosa. Saat belajar, memakainya untuk melewati error lalu kembali merapikannya adalah cara kerja yang wajar. Yang perlu dihindari adalah `clone()` di dalam loop besar tanpa sadar ongkosnya.',
    },
    { kind: 'h', text: 'Empat error yang pasti kamu temui' },
    {
      kind: 'p',
      text: '**1. Koleksi habis setelah ditelusuri.** `for x in daftar` mengambil alih `daftar`. Tambahkan `&` kalau setelah loop kamu masih membutuhkannya.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    let daftar = vec![String::from("kopi"), String::from("teh")];

    for minuman in &daftar { // tanpa &, daftar hilang setelah loop
        println!("- {minuman}");
    }
    println!("{} minuman", daftar.len());
}`,
      output: `- kopi
- teh
2 minuman`,
    },
    {
      kind: 'p',
      text: '**2. Mengambil elemen keluar dari `Vec`.** `let a = daftar[0];` pada `Vec<String>` ditolak (E0507) karena akan meninggalkan lubang di dalam `Vec`. Pinjam dengan `&daftar[0]`, salin dengan `daftar[0].clone()`, atau keluarkan sungguhan dengan `daftar.remove(0)`.',
    },
    {
      kind: 'p',
      text: '**3. Lupa `mut` di salah satu tempat.** Mengubah lewat pinjaman butuh tiga tanda: variabelnya `let mut`, pemanggilannya `&mut nilai`, dan parameternya `&mut T`. Kalau satu saja hilang, compiler menunjuk tempat yang kurang (E0596 atau E0308).',
    },
    {
      kind: 'p',
      text: '**4. Pinjaman terlalu lama.** Kalau muncul E0502 atau E0499, cari pemakaian **terakhir** dari pinjaman pertama. Sering kali cukup memindahkan baris itu ke atas, atau mengambil nilai yang kamu butuhkan sebelum mulai mengubah.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    let mut skor = vec![70, 85, 90];

    // Ambil nilainya dulu. i32 itu Copy, jadi pinjaman selesai di baris ini.
    let tertinggi = *skor.iter().max().unwrap();

    skor.push(tertinggi + 5); // aman, tidak ada pinjaman yang tersisa
    println!("{skor:?}");
}`,
      output: `[70, 85, 90, 95]`,
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Kalau masih terasa berat',
      text: 'Hampir semua orang berkelahi dengan borrow checker di minggu-minggu pertama. Tidak perlu menghafal semua aturan sekarang. Cukup biasakan bertanya "siapa pemiliknya, dan siapa yang sedang meminjam?" setiap kali membaca error. Bab-bab berikutnya akan mengulang pertanyaan ini terus.',
    },
    {
      kind: 'exercise',
      title: 'Latihan 1 — Hitung vokal tanpa menyalin',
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
    {
      kind: 'exercise',
      title: 'Latihan 4 — Perbaiki tanpa clone',
      prompt:
        'Kode ini punya dua error ownership: `fn cetak(daftar: Vec<String>) { for d in daftar { println!("{d}"); } }` lalu di `main`: `let tamu = vec![String::from("Ani"), String::from("Budi")]; cetak(tamu); tamu.push(String::from("Citra")); println!("{}", tamu.len());`. Perbaiki tanpa memakai `.clone()`, dan jelaskan tiap perubahan.',
      lang: 'rust',
      solution: `fn cetak(daftar: &[String]) { // 1. meminjam, karena hanya membaca
    for d in daftar {
        println!("{d}");
    }
}

fn main() {
    let mut tamu = vec![String::from("Ani"), String::from("Budi")]; // 2. mut, karena akan di-push
    cetak(&tamu); // tamu tetap milik main
    tamu.push(String::from("Citra"));
    println!("{}", tamu.len());
}`,
    },
  ],
  quiz: [
    {
      q: 'Apa yang terjadi pada `let b = a;` ketika `a` bertipe `String`?',
      options: [
        'Isi heap disalin, jadi `a` dan `b` berdiri sendiri',
        'Kepemilikan pindah ke `b`, dan `a` tidak berlaku lagi',
        '`a` dan `b` sama-sama menunjuk isi yang sama dan boleh dipakai',
        'Compiler menolak karena `String` tidak bisa ditugaskan ke variabel lain',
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
        'Fungsi boleh mengubah isi teks milik pemanggil',
        'Bisa menerima `String` maupun literal tanpa mengambil alih',
        'Teksnya disalin ke stack sehingga lebih cepat dibaca',
        'Fungsi menjadi pemilik teks dan bebas menyimpannya',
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
        'Karena `String::new()` menghasilkan nilai yang tidak bisa dipinjam',
        'Karena `s` dibuang di akhir fungsi, sehingga reference-nya menggantung',
        'Karena `&s` di akhir fungsi memindahkan `s` ke pemanggil',
        'Karena fungsi tanpa parameter tidak boleh mengembalikan nilai',
      ],
      answer: 1,
      explain:
        'Mengembalikan reference ke data lokal menghasilkan reference menggantung. Rust menolaknya saat kompilasi (E0106/E0515).',
    },
    {
      q: 'Apa yang terjadi pada variabel pemilik setelah nilainya dipindahkan?',
      options: [
        'Tidak bisa dipakai lagi sampai diberi nilai baru',
        'Nilainya kembali ke bawaan tipe, misalnya teks kosong',
        'Variabel itu masih bisa dibaca, tetapi tidak bisa diubah',
        'Variabel itu menjadi reference ke pemilik yang baru',
      ],
      answer: 0,
      explain:
        'Pemindahan mengalihkan kepemilikan; memakai pemilik lama adalah error "value borrowed here after move".',
    },
  ],
}
