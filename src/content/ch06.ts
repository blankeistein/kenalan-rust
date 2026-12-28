import type { Chapter } from './types'

export const ch06: Chapter = {
  number: 6,
  slug: 'koleksi',
  title: 'Vec, String, HashMap, dan Iterator',
  subtitle: 'Wadah data yang selalu dipakai: daftar, teks, tabel kunci-nilai, dan pemrosesan ala fungsional.',
  summary: 'Vec<T>, String vs &str, HashMap/HashSet, dan rantai iterator map/filter/collect.',
  minutes: 35,
  level: 'Menengah',
  goals: [
    'Menggunakan `Vec<T>` termasuk akses aman lewat `get`.',
    'Membedakan `String` dan `&str` serta memilih yang tepat untuk parameter.',
    'Menyimpan dan mengambil data dengan `HashMap`, termasuk entry API.',
    'Menulis rantai iterator yang jelas alih-alih loop manual.',
  ],
  blocks: [
    {
      kind: 'h',
      text: 'Vec: daftar yang bisa tumbuh' },
    {
      kind: 'p',
      text: '`Vec<T>` adalah array dinamis di heap. Semua elemen bertipe sama. Vektor menyimpan panjang dan kapasitas; ketika kapasitas penuh, ia mengalokasikan blok baru (biasanya dua kali lipat) dan memindahkan isinya.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    let mut angka: Vec<i32> = Vec::new();
    angka.push(10);
    angka.push(20);
    angka.push(30);

    let buah = vec!["apel", "jeruk", "mangga"];

    println!("angka = {angka:?}, len = {}", angka.len());
    println!("buah[0] = {}, terakhir = {:?}", buah[0], buah.last());

    angka.pop();
    println!("sesudah pop = {angka:?}");
    println!("kapasitas = {}", angka.capacity());
}`,
      output: `angka = [10, 20, 30], len = 3
buah[0] = apel, terakhir = Some("mangga")
sesudah pop = [10, 20]
kapasitas = 4`,
    },
    {
      kind: 'callout',
      tone: 'warn',
      title: 'Panic atau Option?',
      text: '`v[i]` panic jika indeks di luar batas. `v.get(i)` mengembalikan `Option<&T>`. Pakai `get` ketika indeks berasal dari input luar.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    let nilai = vec![75, 82, 90];

    match nilai.get(5) {
        Some(v) => println!("nilai ke-5 = {v}"),
        None => println!("indeks 5 tidak ada (panjang = {})", nilai.len()),
    }

    for (i, v) in nilai.iter().enumerate() {
        println!("nilai[{i}] = {v}");
    }
}`,
      output: `indeks 5 tidak ada (panjang = 3)
nilai[0] = 75
nilai[1] = 82
nilai[2] = 90`,
    },
    {
      kind: 'p',
      text: 'Tiga cara menelusuri `Vec`: `iter()` memberi `&T`, `iter_mut()` memberi `&mut T`, dan `into_iter()` (atau `for x in vec`) mengambil alih kepemilikan dan memberi `T`.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    let mut kata = vec![String::from("a"), String::from("b")];

    for k in &kata {
        print!("{k} ");
    }
    println!();

    for k in &mut kata {
        k.push('!');
    }
    println!("{kata:?}");

    // into_iter: kata tidak bisa dipakai lagi setelah ini
    for k in kata {
        print!("{k} ");
    }
    println!();
}`,
      output: `a b 
["a!", "b!"]
a! b! `,
    },
    { kind: 'h', text: 'String dan &str' },
    {
      kind: 'p',
      text: '`String` adalah buffer UTF-8 yang bisa tumbuh dan memiliki datanya. `&str` adalah slice string yang meminjam data. Literal string bertipe `&\'static str` karena tertanam di binary program.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    let mut s = String::from("Halo");
    s.push_str(", dunia");
    s.push('!');
    println!("{s} ({} byte)", s.len());

    let gabung = format!("{s} — panjang {}", s.len());
    println!("{gabung}");

    // operator + mengambil alih String di kiri
    let awal = String::from("Rust");
    let hasil = awal + " itu " + "menyenangkan";
    println!("{hasil}");
}`,
      output: `Halo, dunia! (12 byte)
Halo, dunia! — panjang 12
Rust itu menyenangkan`,
    },
    {
      kind: 'callout',
      tone: 'warn',
      title: 'String tidak bisa diindeks dengan angka',
      text: '`s[0]` tidak valid karena satu karakter Unicode bisa memakan beberapa byte. Gunakan `s.chars()`, `s.bytes()`, atau `s.get(0..1)` yang mengembalikan `Option<&str>`.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    let teks = "Halo, 🦀!";

    println!("byte   = {}", teks.len());
    println!("karakter = {}", teks.chars().count());

    for c in teks.chars() {
        print!("[{c}]");
    }
    println!();

    let potong = teks.get(0..4);
    println!("potong 0..4 = {potong:?}");
    println!("huruf besar = {}", teks.to_uppercase());
    println!("kata: {:?}", teks.split_whitespace().collect::<Vec<_>>());
}`,
      output: `byte   = 11
karakter = 8
[H][a][l][o][,][ ][🦀][!]
potong 0..4 = Some("Halo")
huruf besar = HALO, 🦀!
kata: ["Halo,", "🦀!"]`,
    },
    {
      kind: 'table',
      head: ['Kebutuhan', 'Tipe parameter'],
      rows: [
        ['Hanya membaca', '`&str`'],
        ['Mengubah isi di tempat', '`&mut String`'],
        ['Menghasilkan string baru / menyimpan', '`String`'],
        ['Menerima teks milik sendiri & dipinjam', '`impl AsRef<str>`'],
      ],
    },
    { kind: 'h', text: 'HashMap dan HashSet' },
    {
      kind: 'p',
      text: '`HashMap<K, V>` butuh `K: Eq + Hash`. Secara default ia memakai hasher SipHash yang tahan serangan hash-flooding. Untuk performa maksimal pada kunci yang aman, bisa dipakai `ahash` atau `FxHashMap` dari crate pihak ketiga.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use std::collections::HashMap;

fn main() {
    let mut stok: HashMap<&str, u32> = HashMap::new();

    stok.insert("keyboard", 12);
    stok.insert("mouse", 30);

    // insert mengembalikan nilai lama bila ada
    let lama = stok.insert("mouse", 25);
    println!("stok lama mouse = {lama:?}");

    println!("keyboard = {:?}", stok.get("keyboard"));
    println!("monitor  = {:?}", stok.get("monitor"));

    // urutan HashMap acak, jadi kunci diurutkan dulu agar keluaran stabil
    let mut kunci: Vec<_> = stok.keys().copied().collect();
    kunci.sort();

    for nama in kunci {
        println!("{nama}: {}", stok[nama]);
    }

    stok.remove("keyboard");
    println!("jumlah jenis = {}", stok.len());
}`,
      output: `stok lama mouse = Some(30)
keyboard = Some(12)
monitor  = None
keyboard: 12
mouse: 25
jumlah jenis = 1`,
    },
    {
      kind: 'p',
      text: 'Entry API menghindari pencarian ganda dan merupakan cara idiomatis menambah atau memperbarui nilai berdasarkan kunci.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use std::collections::HashMap;

fn main() {
    let teks = "rust itu cepat dan rust itu aman";
    let mut frekuensi: HashMap<&str, u32> = HashMap::new();

    for kata in teks.split_whitespace() {
        *frekuensi.entry(kata).or_insert(0) += 1;
    }

    let mut pasangan: Vec<_> = frekuensi.into_iter().collect();
    pasangan.sort_by(|a, b| b.1.cmp(&a.1).then(a.0.cmp(b.0)));

    for (kata, jumlah) in pasangan {
        println!("{kata:<6} {jumlah}");
    }
}`,
      output: `itu    2
rust   2
aman   1
cepat  1
dan    1`,
    },
    {
      kind: 'p',
      text: '`HashSet<T>` adalah `HashMap<T, ()>` tanpa nilai. `insert` mengembalikan `true` bila elemen benar-benar baru — berguna untuk deteksi duplikat.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use std::collections::HashSet;

fn main() {
    let mut unik = HashSet::new();

    println!("masukkan 3: {}", unik.insert(3));
    println!("masukkan 3 lagi: {}", unik.insert(3));
    println!("masukkan 7: {}", unik.insert(7));
    let mut isi: Vec<_> = unik.iter().copied().collect();
    isi.sort();
    println!("isi: {isi:?}");
    println!("ada 5? {}", unik.contains(&5));

    let a: HashSet<_> = [1, 2, 3, 4].into_iter().collect();
    let b: HashSet<_> = [3, 4, 5].into_iter().collect();

    // urutan HashSet tidak dijamin, jadi diurutkan dulu sebelum dicetak
    let mut irisan: Vec<_> = a.intersection(&b).copied().collect();
    let mut selisih: Vec<_> = a.difference(&b).copied().collect();
    irisan.sort();
    selisih.sort();

    println!("irisan : {irisan:?}");
    println!("selisih: {selisih:?}");
}`,
      output: `masukkan 3: true
masukkan 3 lagi: false
masukkan 7: true
isi: [3, 7]
ada 5? false
irisan : [3, 4]
selisih: [1, 2]`,
    },
    { kind: 'h', text: 'Iterator' },
    {
      kind: 'p',
      text: 'Iterator adalah trait dengan satu method wajib: `next() -> Option<Self::Item>`. Semua koleksi bisa menjadi iterator, dan hasil `map`/`filter` juga iterator — **lazy**, baru dieksekusi saat dikonsumsi oleh `collect`, `sum`, `for`, dan sejenisnya.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    let angka = vec![1, 2, 3, 4, 5, 6, 7, 8];

    let genap_kuadrat: Vec<i32> = angka
        .iter()
        .filter(|n| *n % 2 == 0)
        .map(|n| n * n)
        .collect();

    let total: i32 = angka.iter().sum();
    let maks = angka.iter().max();
    let jumlah_genap = angka.iter().filter(|n| *n % 2 == 0).count();

    println!("genap kuadrat = {genap_kuadrat:?}");
    println!("total = {total}, maks = {maks:?}, jumlah genap = {jumlah_genap}");
    println!("semua positif? {}", angka.iter().all(|n| *n > 0));
    println!("ada > 7? {}", angka.iter().any(|n| *n > 7));
}`,
      output: `genap kuadrat = [4, 16, 36, 64]
total = 36, maks = Some(8), jumlah genap = 4
semua positif? true
ada > 7? true`,
    },
    {
      kind: 'table',
      head: ['Method', 'Fungsi'],
      rows: [
        ['`map`', 'Mengubah setiap elemen'],
        ['`filter`', 'Menyisakan elemen yang lolos predikat'],
        ['`filter_map`', 'Filter dan map sekaligus, membuang `None`'],
        ['`fold`', 'Mengakumulasi nilai dengan state awal'],
        ['`enumerate`', 'Menambahkan indeks'],
        ['`zip`', 'Memasangkan dua iterator'],
        ['`take` / `skip`', 'Mengambil / melewati n elemen'],
        ['`flat_map`', 'Map lalu ratakan hasil yang berupa koleksi'],
      ],
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    let harga = [120_000, 45_000, 300_000];

    let total = harga.iter().fold(0, |acc, h| acc + h);
    let rata = total as f64 / harga.len() as f64;

    let nama = ["kopi", "teh", "jus"];
    let menu: Vec<String> = nama
        .iter()
        .zip(harga.iter())
        .map(|(n, h)| format!("{n} = Rp{h}"))
        .collect();

    println!("{menu:?}");
    println!("total Rp{total}, rata-rata Rp{rata:.0}");

    let paragraf = "satu dua tiga";
    let gabung = paragraf
        .split(' ')
        .enumerate()
        .map(|(i, w)| format!("{}. {w}", i + 1))
        .collect::<Vec<_>>()
        .join(", ");
    println!("{gabung}");
}`,
      output: `["kopi = Rp120000", "teh = Rp45000", "jus = Rp300000"]
total Rp465000, rata-rata Rp155000
1. satu, 2. dua, 3. tiga`,
    },
    {
      kind: 'callout',
      tone: 'warn',
      title: 'Jangan mengubah koleksi saat menelusurinya',
      text: '`for x in &v { v.push(1); }` ditolak borrow checker. Kumpulkan perubahan dulu (di `Vec` sementara), lalu terapkan setelah loop selesai.',
    },
    {
      kind: 'exercise',
      title: 'Latihan 1 — Rekap nilai',
      prompt:
        'Diberikan `Vec<(String, u32)>` berisi (nama, nilai). Buat `HashMap<String, Vec<u32>>` yang mengelompokkan nilai per nama, lalu cetak rata-rata setiap siswa dengan dua angka desimal. Gunakan entry API dan iterator, bukan loop manual untuk rata-rata.',
      lang: 'rust',
      solution: `use std::collections::HashMap;

fn main() {
    let data = vec![
        (String::from("Ayu"), 80),
        (String::from("Bima"), 75),
        (String::from("Ayu"), 92),
        (String::from("Bima"), 88),
    ];

    let mut per_siswa: HashMap<String, Vec<u32>> = HashMap::new();
    for (nama, nilai) in data {
        per_siswa.entry(nama).or_default().push(nilai);
    }

    let mut urut: Vec<_> = per_siswa.into_iter().collect();
    urut.sort_by(|a, b| a.0.cmp(&b.0));

    for (nama, nilai) in urut {
        let rata = nilai.iter().sum::<u32>() as f64 / nilai.len() as f64;
        println!("{nama}: {rata:.2} dari {:?}", nilai);
    }
}`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 2 — Bersihkan daftar tamu',
      prompt:
        'Mulai dari `vec!["Sari", "budi", "", "SARI", "Andi", "budi"]`. Hasilkan `Vec<String>` yang huruf kecil semua, tanpa entri kosong, tanpa nama kembar, dan terurut abjad. Cetak daftar akhirnya beserta jumlahnya.',
      lang: 'rust',
      solution: `fn main() {
    let mentah = vec!["Sari", "budi", "", "SARI", "Andi", "budi"];

    let mut tamu: Vec<String> = mentah
        .iter()
        .filter(|nama| !nama.is_empty())
        .map(|nama| nama.to_lowercase())
        .collect();

    tamu.sort();
    tamu.dedup(); // hanya membuang kembar yang bersebelahan, jadi urutkan dulu

    println!("{tamu:?}");
    println!("{} tamu", tamu.len());
}`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 3 — Menghitung frekuensi kata',
      prompt:
        'Tulis `fn hitung_kata(teks: &str) -> HashMap<&str, u32>` yang menghitung kemunculan setiap kata memakai `entry(...).or_insert(0)`. Di `main`, urutkan hasilnya menurut abjad lalu cetak `kata` rata kiri lebar 6 dan jumlahnya.',
      lang: 'rust',
      solution: `use std::collections::HashMap;

fn hitung_kata(teks: &str) -> HashMap<&str, u32> {
    let mut hasil = HashMap::new();
    for kata in teks.split_whitespace() {
        *hasil.entry(kata).or_insert(0) += 1;
    }
    hasil
}

fn main() {
    let peta = hitung_kata("rust itu aman rust itu cepat");
    let mut pasangan: Vec<_> = peta.into_iter().collect();
    pasangan.sort();
    for (kata, n) in pasangan {
        println!("{kata:<6} {n}");
    }
}`,
    },
  ],
  quiz: [
    {
      q: 'Apa yang dikembalikan `vec.pop()`?',
      options: [
        '`T`, dan panic bila vektornya kosong',
        '`Option<T>`',
        '`Result<T, Error>`',
        '`&T` ke elemen terakhir',
      ],
      answer: 1,
      explain:
        '`pop` mengembalikan `Some(elemen)` atau `None` bila vektor kosong, sehingga kamu wajib menangani kasus kosong.',
    },
    {
      q: 'Kenapa `s[0]` tidak bisa dipakai pada `String`?',
      options: [
        'Karena `String` disimpan di heap dan heap tidak bisa diindeks',
        'Karena satu huruf bisa memakan beberapa byte, jadi posisinya tidak pasti',
        'Karena indeks pada `String` dimulai dari 1, bukan dari 0',
        'Karena `String` harus dideklarasikan `mut` sebelum bisa diindeks',
      ],
      answer: 1,
      explain:
        'String adalah byte UTF-8. Indeks byte bisa jatuh di tengah karakter. Gunakan `chars()` atau `get(range)` bila butuh aman.',
    },
    {
      q: 'Apa kegunaan `entry(k).or_insert(0)`?',
      options: [
        'Mengganti nilai pada `k` dengan 0, walau kuncinya sudah ada',
        'Mengisi 0 bila `k` belum ada, lalu memberi `&mut` ke nilainya',
        'Mengembalikan salinan nilai, atau 0 kalau kuncinya tidak ada',
        'Menghapus kunci `k` kalau nilainya sudah mencapai 0',
      ],
      answer: 1,
      explain:
        'Entry API menyisipkan nilai default bila kunci belum ada, lalu mengembalikan referensi mutable ke nilai tersebut — satu pencarian saja.',
    },
    {
      q: 'Kapan `map` pada iterator benar-benar dijalankan?',
      options: [
        'Langsung saat `map` dipanggil, dan hasilnya disimpan sementara',
        'Saat iteratornya dikonsumsi, misalnya oleh `collect`',
        'Saat compiler mengompilasi loop-nya menjadi kode mesin',
        'Saat variabel iterator itu keluar dari scope',
      ],
      answer: 1,
      explain:
        'Iterator bersifat lazy. Rantai adaptor hanya menyiapkan komputasi; eksekusi terjadi saat ada konsumen seperti `collect`, `sum`, atau `for`.',
    },
    {
      q: 'Tipe apa yang diberikan `for x in &vec` dibanding `for x in vec`?',
      options: [
        '`&T` vs `T`',
        '`T` vs `&T`',
        '`&mut T` vs `T`',
        '`&T` vs `&mut T`',
      ],
      answer: 0,
      explain:
        '`&vec` menghasilkan `&T` (meminjam, vektor masih bisa dipakai), sedangkan `vec` memindahkan isinya lewat `into_iter()` sehingga vektor tidak bisa dipakai lagi.',
    },
    {
      q: 'Mengapa `Vec::get(10)` lebih aman daripada `vec[10]`?',
      options: [
        'Karena `get` mengembalikan `None`, bukan panic, bila di luar batas',
        'Karena `get` memperpanjang vektor kalau indeksnya belum ada',
        'Karena `vec[10]` mengembalikan data acak kalau di luar batas',
        'Karena `get` memeriksa batasnya saat kompilasi, bukan saat runtime',
      ],
      answer: 0,
      explain:
        'Akses indeks memicu panic saat di luar batas; `get` mengembalikan `None` sehingga bisa ditangani.',
    },
  ],
}
