import type { Chapter } from './types'

export const chClosures: Chapter = {
  number: 7,
  slug: 'closure',
  title: 'Closure, Iterator, & Fungsi Tingkat Tinggi',
  subtitle: 'Fungsi yang membawa bekal dari sekitarnya, dan cara merangkai iterator.',
  summary:
    'Closure dan tiga trait Fn, menangkap lingkungan dengan move, membangun iterator sendiri, serta merangkai map/filter/collect.',
  minutes: 34,
  level: 'Menengah',
  goals: [
    'Menjelaskan closure sebagai fungsi yang menangkap variabel di sekitarnya.',
    'Memilih antara `Fn`, `FnMut`, dan `FnOnce` sesuai kebutuhan.',
    'Merangkai iterator tanpa loop manual dan tahu kapan iterator dievaluasi.',
    'Membuat tipe iterator sendiri dengan mengimplementasikan `Iterator`.',
  ],
  blocks: [
    { kind: 'h', text: 'Kenapa ini penting' },
    {
      kind: 'p',
      text: 'Bayangkan kamu menyuruh seorang asisten mengantar paket. Asisten biasa hanya butuh alamat — semua informasi datang lewat argumen. Closure seperti asisten yang **membawa tas berisi barang dari mejamu**: fungsi kecil yang otomatis memegang variabel di sekitarnya tanpa perlu kamu oper satu per satu. Di Rust hampir semua API modern berbentuk closure dan iterator: `map`, `filter`, `sort_by_key`, `thread::spawn`, `entry().or_insert_with()`. Tanpa closure, kode Rust terasa seperti menulis C dengan pengaman.',
    },
    {
      kind: 'p',
      text: 'Iterator adalah pasangan alaminya. Alih-alih menyuruh komputer "for dari 0 sampai n, ambil, cek, simpan", kamu merangkai **apa** yang ingin dihasilkan. Compiler yang menyusun loop-nya, dan hasilnya biasanya sama cepat atau lebih cepat daripada loop manual.',
    },
    {
      kind: 'table',
      head: ['Bentuk', 'Arti'],
      rows: [
        ['`|a, b| a + b`', 'Closure tanpa nama; tipe parameter sering disimpulkan'],
        ['`let f = |x| x * 2;`', 'Closure disimpan di variabel, dipanggil `f(3)`'],
        ['`Fn`', 'Boleh dipanggil berulang, hanya membaca tangkapan'],
        ['`FnMut`', 'Boleh mengubah tangkapan, butuh `&mut self`'],
        ['`FnOnce`', 'Memakan tangkapan; hanya bisa dipanggil sekali'],
        ['`move |x| ...`', 'Memaksa closure mengambil kepemilikan tangkapan'],
        ['`iter().map(f)`', 'Iterator baru yang malas (lazy), belum berjalan'],
        ['`collect::<Vec<_>>()`', 'Mengonsumsi iterator menjadi koleksi'],
      ],
    },
    { kind: 'h', text: 'Closure paling sederhana' },
    {
      kind: 'p',
      text: 'Sintaksnya `|parameter| ekspresi`. Tanda pipa menggantikan tanda kurung fungsi, dan tubuhnya boleh satu ekspresi seperti fungsi biasa.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    let tambah = |a: i32, b: i32| a + b;
    println!("3 + 4 = {}", tambah(3, 4));

    // Closure anonim yang langsung dipanggil.
    println!("10 - 4 = {}", (|a, b| a - b)(10, 4));

    // Menyimpan closure di dalam Vec.
    let operasi: Vec<Box<dyn Fn(i32, i32) -> i32>> = vec![
        Box::new(|a, b| a + b),
        Box::new(|a, b| a * b),
    ];
    for f in &operasi {
        println!("hasil = {}", f(6, 7));
    }
}`,
      output: `3 + 4 = 7
10 - 4 = 6
hasil = 13
hasil = 42`,
    },
    {
      kind: 'p',
      text: 'Baris `Vec<Box<dyn Fn(i32, i32) -> i32>>` penting: setiap closure punya tipe unik yang tidak bisa ditulis tangan, jadi untuk menyimpannya dalam koleksi kita pakai trait object `dyn Fn`. Kalau hanya butuh satu closure di satu variabel, `let f = |...|` sudah cukup dan tidak mengalokasikan heap.',
    },
    { kind: 'h', text: 'Menangkap lingkungan: pinjam, pinjam mutable, ambil alih' },
    {
      kind: 'p',
      text: 'Saat closure memakai variabel luar, compiler memilih cara menangkap yang paling ringan: pinjam immutable dulu, naik ke pinjam mutable bila perlu mengubah, dan terakhir mengambil kepemilikan.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'Menangkap dengan borrow',
      code: `fn main() {
    let nama = String::from("Rust");
    let sapa = || println!("Halo, {nama}!");

    sapa();
    sapa();
    println!("Nama masih bisa dipakai: {nama}");
}`,
      output: `Halo, Rust!
Halo, Rust!
Nama masih bisa dipakai: Rust`,
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'Menangkap dengan move',
      code: `fn main() {
    let nama = String::from("Rust");
    let ambil = move || println!("Aku membawa {nama}");

    ambil();
    // println!("{nama}"); // error[E0382]: borrow of moved value: nama
}`,
      output: `Aku membawa Rust`,
    },
    {
      kind: 'p',
      text: '`move` memaksa closure mengambil kepemilikan. Ini wajib saat closure dikirim ke thread lain, karena thread baru tidak boleh meminjam data milik stack thread pemanggil — thread pemanggil bisa selesai lebih dulu.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'move + thread',
      code: `use std::thread;

fn main() {
    let nama = String::from("Rust");
    let handle = thread::spawn(move || format!("Halo dari thread: {nama}"));
    println!("{}", handle.join().unwrap());
}`,
      output: `Halo dari thread: Rust`,
    },
    { kind: 'h', text: 'Tiga trait: Fn, FnMut, FnOnce' },
    {
      kind: 'p',
      text: 'Setiap closure mengimplementasikan satu atau lebih dari tiga trait ini, tergantung bagaimana ia memakai tangkapannya. Saat menulis fungsi yang menerima closure, pilih trait yang paling longgar kebutuhannya — `Fn` kalau cukup membaca, `FnMut` kalau perlu mengubah, `FnOnce` kalau closure akan memakan tangkapannya.',
    },
    {
      kind: 'table',
      head: ['Trait', 'Method yang dipanggil', 'Contoh closure', 'Boleh dipanggil'],
      rows: [
        ['`Fn`', '`self` (lewat `&self`)', '`|x| x + batas`', 'Berapa kali pun'],
        ['`FnMut`', '`&mut self`', '`|| total += 1`', 'Berapa kali pun, satu per satu'],
        ['`FnOnce`', '`self`', '`|| daftar` (memindahkan `daftar`)', 'Sekali saja'],
      ],
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'Menerima closure sebagai parameter',
      code: `fn ulangi<F: Fn(u32)>(kali: u32, aksi: F) {
    for i in 0..kali {
        aksi(i);
    }
}

fn main() {
    ulangi(3, |i| println!("iterasi {i}"));

    let nama = "Rust";
    ulangi(2, |i| println!("{i}: suka {nama}"));
}`,
      output: `iterasi 0
iterasi 1
iterasi 2
0: suka Rust
1: suka Rust`,
    },
    {
      kind: 'p',
      text: 'Bound `F: Fn(u32)` berarti "tipe apa pun yang bisa dipanggil dengan satu `u32` dan tidak mengubah apa pun". Ini lebih fleksibel daripada `fn(u32)` karena menerima fungsi biasa **dan** closure yang menangkap variabel.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'FnMut: closure yang menghitung',
      code: `fn main() {
    let mut jumlah = 0;
    let mut tambah = || jumlah += 1;

    tambah();
    tambah();
    tambah();

    println!("dipanggil {jumlah} kali");
}`,
      output: `dipanggil 3 kali`,
    },
    {
      kind: 'callout',
      tone: 'warn',
      title: 'Kalau salah: lupa `mut` pada closure',
      text: 'Closure yang mengubah tangkapannya butuh binding `mut`, karena memanggilnya berarti meminjam `&mut`. Lupa menuliskannya menghasilkan `error[E0596]: cannot borrow tambah as mutable, as it is not declared as mutable` dengan saran `consider changing this to be mutable: let mut tambah`.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'FnOnce: memakan tangkapan',
      code: `fn jalankan<F: FnOnce() -> String>(f: F) -> String {
    f()
}

fn main() {
    let pesan = String::from("selesai");
    let ambil = || pesan; // memindahkan pesan keluar dari closure
    println!("{}", jalankan(ambil));
}`,
      output: `selesai`,
    },
    { kind: 'h', text: 'Iterator: rantai yang malas' },
    {
      kind: 'p',
      text: 'Iterator adalah nilai yang punya method `next() -> Option<Item>`. Semua adaptor seperti `map`, `filter`, dan `take` hanya **membungkus** iterator lama; tidak ada elemen yang diproses sampai ada yang mengonsumsinya dengan `collect`, `for`, `sum`, atau `count`.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'map + filter + collect',
      code: `fn main() {
    let angka = vec![1, 2, 3, 4, 5, 6];
    let genap_kuadrat: Vec<i32> = angka
        .iter()
        .filter(|&&n| n % 2 == 0)
        .map(|&n| n * n)
        .collect();

    println!("{genap_kuadrat:?}");
}`,
      output: `[4, 16, 36]`,
    },
    {
      kind: 'p',
      text: 'Perhatikan polanya: `iter()` memberi `&i32`, jadi `filter` menerima `&&i32` (satu `&` dari iterator, satu dari parameter) dan `map` menerima `&i32`. Pola `|&&n|` memang terlihat aneh pada awalnya; kalau bingung, tulis `|n| **n % 2 == 0` yang setara.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'Bukti iterator itu malas',
      code: `fn main() {
    let v = vec![1, 2, 3];
    let belum_jalan = v.iter().map(|n| {
        println!("memproses {n}");
        n * 10
    });

    println!("iterator dibuat, belum ada yang dicetak");

    let hasil: Vec<i32> = belum_jalan.collect();
    println!("{hasil:?}");
}`,
      output: `iterator dibuat, belum ada yang dicetak
memproses 1
memproses 2
memproses 3
[10, 20, 30]`,
    },
    {
      kind: 'table',
      head: ['Metode', 'Kegunaan'],
      rows: [
        ['`map(f)`', 'Mengubah setiap elemen'],
        ['`filter(pred)`', 'Menyisakan elemen yang lolos predikat'],
        ['`filter_map(f)`', 'Mengubah sekaligus membuang `None`'],
        ['`take(n)` / `skip(n)`', 'Ambil n pertama / lewati n pertama'],
        ['`chain(other)`', 'Menyambung dua iterator'],
        ['`enumerate()`', 'Menjadi pasangan `(indeks, elemen)`'],
        ['`zip(other)`', 'Memasangkan elemen berurutan'],
        ['`flat_map(f)`', 'Satu elemen menjadi banyak, lalu diratakan'],
        ['`sum()` / `count()` / `max()`', 'Mengonsumsi iterator menjadi satu nilai'],
        ['`collect::<Vec<_>>()`', 'Mengonsumsi menjadi koleksi'],
      ],
    },
    { kind: 'h', text: 'Menulis iterator sendiri' },
    {
      kind: 'p',
      text: 'Cukup satu method: `next`. Compiler memberi semua adaptor lain secara gratis, termasuk `for`, `map`, `sum`, dan `collect`.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `struct HitungMundur {
    sisa: u32,
}

impl Iterator for HitungMundur {
    type Item = u32;

    fn next(&mut self) -> Option<Self::Item> {
        if self.sisa == 0 {
            return None;
        }
        self.sisa -= 1;
        Some(self.sisa)
    }
}

fn main() {
    let mundur = HitungMundur { sisa: 3 };
    for n in mundur {
        print!("{n} ");
    }
    println!("liftoff!");

    let jumlah: u32 = HitungMundur { sisa: 5 }.sum();
    println!("jumlah = {jumlah}");
}`,
      output: `2 1 0 liftoff!
jumlah = 10`,
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Kapan pakai loop, kapan pakai iterator',
      text: 'Pakai loop `for` bila isinya efek samping rumit atau ada `break`/`continue` bercabang. Pakai iterator bila tujuannya mengubah dan menyaring data: lebih ringkas, tidak perlu variabel penampung, dan sering lebih cepat karena batas perulangan diketahui compiler.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'Closure di API HashMap',
      code: `use std::collections::HashMap;

fn main() {
    let kalimat = "merah biru merah hijau merah biru";
    let mut hitung: HashMap<&str, usize> = HashMap::new();

    for kata in kalimat.split_whitespace() {
        *hitung.entry(kata).or_insert_with(|| 0) += 1;
    }

    let mut pasangan: Vec<(&str, usize)> = hitung.into_iter().collect();
    pasangan.sort();
    for (kata, n) in pasangan {
        println!("{kata}: {n}");
    }
}`,
      output: `biru: 2
hijau: 1
merah: 3`,
    },
    { kind: 'h', text: 'fn pointer vs closure' },
    {
      kind: 'p',
      text: 'Closure tanpa tangkapan bisa dipaksa menjadi `fn` pointer. Bedanya: `fn(i32) -> i32` adalah pointer biasa yang bisa disimpan di struct tanpa parameter generik, sedangkan `impl Fn` bisa membawa data. Kalau sebuah fungsi tidak perlu menangkap apa pun, `fn` pointer membuat tipe lebih sederhana.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn kuadrat(n: i32) -> i32 {
    n * n
}

fn terapkan(f: fn(i32) -> i32, nilai: i32) -> i32 {
    f(nilai)
}

fn main() {
    let closure = |n: i32| n * n;
    println!("fungsi  : {}", terapkan(kuadrat, 5));
    println!("closure : {}", terapkan(closure, 5));

    let faktor = 3;
    let kali_tiga = |n: i32| n * faktor;
    println!("tangkap : {}", kali_tiga(5));
    // terapkan(kali_tiga, 5); // error: closure menangkap faktor, bukan fn pointer
}`,
      output: `fungsi  : 25
closure : 25
tangkap : 15`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 1 — Peta nilai',
      prompt:
        'Tulis fungsi `dua_kali(&[i32]) -> Vec<i32>` yang mengembalikan setiap elemen dikali dua, memakai `iter`, `map`, dan `collect` (tanpa loop manual). Panggil dengan `&[1, 2, 3]` dan cetak hasilnya dengan `{:?}`.',
      lang: 'rust',
      solution: `fn dua_kali(angka: &[i32]) -> Vec<i32> {
    angka.iter().map(|n| n * 2).collect()
}

fn main() {
    println!("{:?}", dua_kali(&[1, 2, 3]));
}`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 2 — Penghitung dengan FnMut',
      prompt:
        'Tulis fungsi `ulang<F: FnMut()>(kali: usize, aksi: F)` yang memanggil `aksi` sebanyak `kali`. Di `main`, buat variabel `total = 0`, panggil `ulang(5, || total += 1)`, lalu cetak `total`.',
      lang: 'rust',
      solution: `fn ulang<F: FnMut()>(kali: usize, mut aksi: F) {
    for _ in 0..kali {
        aksi();
    }
}

fn main() {
    let mut total = 0;
    ulang(5, || total += 1);
    println!("total = {total}");
}`,
    },
  ],
  quiz: [
    {
      q: 'Apa yang membuat closure berbeda dari fungsi biasa?',
      options: [
        'Closure selalu di-inline sehingga tidak punya biaya pemanggilan',
        'Closure bisa menangkap dan memakai variabel dari scope tempat ia dibuat',
        'Closure wajib menuliskan tipe parameter dan tipe kembaliannya',
        'Closure hanya bisa dipanggil sekali, lalu dibuang',
      ],
      answer: 1,
      explain:
        'Fungsi biasa hanya melihat argumennya. Closure membaca variabel di sekitarnya, lalu menangkapnya dengan borrow, borrow mutable, atau move.',
    },
    {
      q: 'Kapan `move` wajib dipakai pada closure?',
      options: [
        'Setiap kali closure menerima parameter bertipe non-`Copy`',
        'Saat closure mengubah variabel yang ditangkapnya',
        'Saat closure bisa hidup lebih lama daripada variabel yang ditangkapnya',
        'Saat closure dikirim sebagai argumen ke `map` atau `filter`',
      ],
      answer: 2,
      explain:
        'Thread baru tidak boleh meminjam data stack thread pemanggil, jadi kepemilikan harus dipindahkan dengan `move`.',
    },
    {
      q: 'Trait manakah yang dipakai closure yang mengubah variabel tangkapannya?',
      options: ['`Fn`', '`FnMut`', '`FnOnce`', '`Copy`'],
      answer: 1,
      explain:
        'Mengubah tangkapan berarti butuh `&mut self`, yaitu `FnMut`. `Fn` hanya membaca, `FnOnce` memakan tangkapannya.',
    },
    {
      q: 'Kenapa `angka.iter().map(|n| n * 2)` tidak langsung mengerjakan apa pun?',
      options: [
        'Karena `iter()` meminjam, dan `map` membutuhkan kepemilikan penuh',
        'Karena iterator malas: baru bekerja saat dikonsumsi',
        'Karena hasil `map` dibuang compiler kalau tidak diberi tipe',
        'Karena `map` berjalan di thread lain dan belum sempat selesai',
      ],
      answer: 1,
      explain:
        'Adaptor iterator malas. Tanpa `collect`, `sum`, `for`, atau konsumen lain, tidak ada elemen yang diproses.',
    },
    {
      q: 'Method minimum yang harus diimplementasikan untuk membuat iterator sendiri adalah...',
      options: ['`next`', '`size_hint`', '`collect`', '`into_iter`'],
      answer: 0,
      explain:
        '`next` satu-satunya yang wajib; method lain punya implementasi default yang dibangun di atasnya.',
    },
    {
      q: 'Apa bedanya `fn(i32) -> i32` dengan `impl Fn(i32) -> i32`?',
      options: [
        '`fn` diperiksa saat runtime, sedangkan `impl Fn` diperiksa saat kompilasi',
        '`fn` tidak membawa data; `impl Fn` juga menerima closure yang menangkap variabel',
        '`fn` hanya untuk method di blok impl, `impl Fn` untuk fungsi bebas',
        '`impl Fn` hanya menerima closure, tidak bisa menerima fungsi biasa',
      ],
      answer: 1,
      explain:
        '`fn` pointer hanya bisa menunjuk fungsi atau closure tanpa tangkapan. `impl Fn` menerima keduanya, termasuk closure yang membawa data.',
    },
  ],
}
