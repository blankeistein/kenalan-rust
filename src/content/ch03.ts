import type { Chapter } from './types'

export const ch03: Chapter = {
  number: 3,
  slug: 'kendali-alur',
  title: 'Kendali Alur dan Pattern Matching',
  subtitle: 'if sebagai ekspresi, loop, dan `match` — senjata utama Rust untuk bercabang.',
  summary: 'if/else ekspresif, loop/while/for, label, match lengkap dengan guard, if let, let else.',
  minutes: 30,
  level: 'Pemula',
  goals: [
    'Memakai if/else sebagai ekspresi yang menghasilkan nilai.',
    'Memilih antara loop, while, dan for dengan alasan yang tepat.',
    'Menulis match dengan literal, range, or-pattern, guard, dan binding @.',
    'Merapikan kode dengan if let, while let, dan let else.',
  ],
  blocks: [
    {
      kind: 'p',
      text: 'Di Rust, `if`, `match`, dan blok `{}` semuanya **ekspresi** yang menghasilkan nilai. Karena itu tidak ada operator ternary: `if` sudah mengembalikan nilai.',
    },
    { kind: 'h', text: 'if sebagai ekspresi' },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    let nilai = 78;

    if nilai >= 85 {
        println!("Predikat: A");
    } else if nilai >= 70 {
        println!("Predikat: B");
    } else if nilai >= 60 {
        println!("Predikat: C");
    } else {
        println!("Predikat: D");
    }

    // if menghasilkan nilai
    let status = if nilai >= 70 { "lulus" } else { "remedial" };
    println!("Status: {status}");
}`,
      output: `Predikat: B
Status: lulus`,
    },
    {
      kind: 'callout',
      tone: 'warn',
      title: 'Kedua cabang harus bertipe sama',
      text: '`let x = if c { 1 } else { "dua" };` ditolak compiler. Jika salah satu cabang tidak menghasilkan nilai berguna, cabang itu mengembalikan `()`.',
    },
    {
      kind: 'p',
      text: 'Kondisi `if` wajib bertipe `bool`. Rust tidak menganggap angka 0 atau string kosong sebagai false seperti JavaScript atau Python.',
    },
    { kind: 'h', text: 'Tiga jenis loop' },
    {
      kind: 'p',
      text: '`loop` berputar tanpa henti sampai `break`. `while` berputar selama kondisi benar. `for` menelusuri iterator — ini yang paling sering dipakai karena tidak bisa lupa menaikkan penghitung.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    // 1. loop: bisa mengembalikan nilai lewat break
    let mut percobaan = 0;
    let jawaban = loop {
        percobaan += 1;
        if percobaan == 3 {
            break percobaan * 7;
        }
    };
    println!("berhenti di percobaan {percobaan}, hasil {jawaban}");

    // 2. while
    let mut mundur = 3;
    while mundur > 0 {
        print!("{mundur} ");
        mundur -= 1;
    }
    println!("luncur!");

    // 3. for atas range
    for i in 1..=3 {
        println!("putaran {i}");
    }
}`,
      output: `berhenti di percobaan 3, hasil 21
3 2 1 luncur!
putaran 1
putaran 2
putaran 3`,
    },
    {
      kind: 'p',
      text: '`for` bekerja untuk array, `Vec`, `HashMap`, dan apa pun yang mengimplementasikan `IntoIterator`. Untuk menelusuri dengan indeks, gunakan `enumerate`.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    let buah = ["apel", "jeruk", "mangga"];

    for (i, nama) in buah.iter().enumerate() {
        println!("{}. {nama}", i + 1);
    }

    for angka in (0..10).rev().step_by(3) {
        print!("{angka} ");
    }
    println!();
}`,
      output: `1. apel
2. jeruk
3. mangga
9 6 3 0 `,
    },
    {
      kind: 'p',
      text: 'Loop bersarang bisa dihentikan sekaligus dengan **label**. Label ditulis dengan tanda kutip: `\'luar:`.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    let grid = [[1, 2, 3], [4, 5, 6], [7, 8, 9]];
    let dicari = 5;

    'baris: for (r, baris) in grid.iter().enumerate() {
        for (c, &nilai) in baris.iter().enumerate() {
            if nilai == dicari {
                println!("ditemukan di baris {r}, kolom {c}");
                break 'baris;
            }
        }
    }
}`,
      output: `ditemukan di baris 1, kolom 1`,
    },
    { kind: 'h', text: 'match: pencocokan pola' },
    {
      kind: 'p',
      text: '`match` membandingkan nilai dengan serangkaian pola. Compiler memastikan **seluruh kemungkinan tertangani** (exhaustive), sehingga kamu tidak bisa lupa satu kasus.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn kategori(n: i32) -> &'static str {
    match n {
        0 => "nol",
        1..=9 => "satuan",
        10 | 20 | 30 => "puluhan bulat",
        n if n < 0 => {
            println!("nilai negatif: {n}");
            "negatif"
        }
        _ => "lainnya",
    }
}

fn main() {
    for n in [0, 7, 20, -4, 1337] {
        println!("{n:>5} -> {}", kategori(n));
    }
}`,
      output: `    0 -> nol
    7 -> satuan
   20 -> puluhan bulat
nilai negatif: -4
   -4 -> negatif
 1337 -> lainnya`,
    },
    {
      kind: 'ul',
      items: [
        '`0`, `10 | 20` — pola literal dan or-pattern.',
        '`1..=9` — range inklusif.',
        '`n if n < 0` — **guard**: pola dengan syarat tambahan.',
        '`n @ 1..=5` — menangkap nilai sekaligus membatasinya dengan pola.',
        '`_` — wildcard, menangkap apa pun tanpa memberi nama.',
      ],
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    for n in [3, 12] {
        match n {
            kecil @ 1..=5 => println!("{kecil} itu kecil"),
            besar @ 6..=20 => println!("{besar} itu besar"),
            lain => println!("{lain} di luar rentang"),
        }
    }
}`,
      output: `3 itu kecil
12 itu besar`,
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'match vs if/else',
      text: 'Gunakan `match` ketika memeriksa satu nilai terhadap banyak pola, terutama enum. Gunakan `if/else` untuk kondisi boolean yang saling terkait (misalnya beberapa rentang yang tumpang tindih).',
    },
    { kind: 'h', text: 'if let, while let, dan let else' },
    {
      kind: 'p',
      text: 'Ketika hanya satu pola yang menarik, `if let` menghindari `match` dengan satu cabang dan satu wildcard.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    let mungkin: Option<&str> = Some("kunci");

    if let Some(kunci) = mungkin {
        println!("ada kunci: {kunci}");
    } else {
        println!("tidak ada kunci");
    }

    let mut tumpukan = vec![1, 2, 3];
    while let Some(atas) = tumpukan.pop() {
        println!("ambil {atas}");
    }
    println!("sisa: {tumpukan:?}");
}`,
      output: `ada kunci: kunci
ambil 3
ambil 2
ambil 1
sisa: []`,
    },
    {
      kind: 'p',
      text: '`let else` berguna untuk "early return" saat pola harus cocok. Binding yang dihasilkan berlaku di sisa blok.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn parsing(teks: &str) -> u32 {
    let Ok(angka) = teks.trim().parse::<u32>() else {
        println!("bukan angka: {teks:?}");
        return 0;
    };
    angka * 2
}

fn main() {
    println!("{}", parsing("21"));
    println!("{}", parsing("abc"));
}`,
      output: `42
bukan angka: "abc"
0`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 1 — FizzBuzz dengan match',
      prompt:
        'Tulis program yang mencetak angka 1 sampai 15. Untuk kelipatan 3 cetak "Fizz", kelipatan 5 cetak "Buzz", kelipatan keduanya cetak "FizzBuzz". Gunakan `match` dengan pola tuple `(n % 3, n % 5)`.',
      lang: 'rust',
      solution: `fn main() {
    for n in 1..=15 {
        match (n % 3, n % 5) {
            (0, 0) => println!("FizzBuzz"),
            (0, _) => println!("Fizz"),
            (_, 0) => println!("Buzz"),
            _ => println!("{n}"),
        }
    }
}`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 2 — Bilangan prima pertama',
      prompt:
        'Cetak semua bilangan prima dari 2 sampai 30. Untuk tiap `n`, coba pembagi mulai 2 dan berhenti lebih awal begitu ada yang habis membagi. Pakai label loop dan `continue` supaya langsung pindah ke `n` berikutnya.',
      lang: 'rust',
      solution: `fn main() {
    'angka: for n in 2..=30 {
        let mut pembagi = 2;
        while pembagi * pembagi <= n {
            if n % pembagi == 0 {
                continue 'angka; // bukan prima, lanjut ke n berikutnya
            }
            pembagi += 1;
        }
        println!("{n}");
    }
}`,
    },
  ],
  quiz: [
    {
      q: 'Apa nilai dari `let x = if true { 1 } else { 2 };`?',
      options: ['`()`', '1', '2', 'Error kompilasi'],
      answer: 1,
      explain:
        '`if` adalah ekspresi. Cabang yang dievaluasi adalah `true`, sehingga `x` bernilai 1.',
    },
    {
      q: 'Loop mana yang paling aman untuk menelusuri array tanpa risiko indeks keluar batas?',
      options: ['`loop` dengan penghitung', '`while i < panjang`', '`for` atas iterator', '`loop` dengan break'],
      answer: 2,
      explain:
        '`for` menelusuri elemen langsung lewat iterator, sehingga tidak ada indeks yang bisa keluar batas.',
    },
    {
      q: 'Apa yang wajib dipenuhi `match` agar bisa dikompilasi?',
      options: [
        'Setidaknya ada dua cabang dan satu cabang `_`',
        'Setiap cabang mengembalikan nilai dengan tipe yang berbeda',
        'Semua kemungkinan nilai harus tertangani, boleh lewat `_`',
        'Pola ditulis berurutan dari nilai terkecil',
      ],
      answer: 2,
      explain:
        '`match` wajib exhaustive. Compiler menolak jika masih ada nilai yang tidak tertangani; wildcard `_` biasanya dipakai untuk menutup sisanya.',
    },
    {
      q: 'Kapan `while let Some(x) = ...` berhenti?',
      options: [
        'Saat `x` bernilai nol atau `false`',
        'Saat polanya tidak cocok lagi, misalnya ketika mendapat `None`',
        'Saat ditemukan `break`, karena tanpa itu perulangan tidak berakhir',
        'Saat `x` keluar dari scope di akhir badan loop',
      ],
      answer: 1,
      explain:
        '`while let` berulang selama pola cocok. Pada `Option`, itu berarti selama nilainya `Some`.',
    },
    {
      q: 'Apa fungsi `let ... else`?',
      options: [
        'Memberi nilai bawaan ke variabel kalau polanya gagal, lalu lanjut ke baris berikutnya',
        'Menangani pola yang gagal; cabang `else` wajib keluar, misalnya dengan `return`',
        'Membuat variabel yang nilainya baru dihitung saat pertama kali dipakai',
        'Menjalankan cabang `else` hanya kalau variabelnya belum pernah dipakai',
      ],
      answer: 1,
      explain:
        '`let else` memaksa cabang `else` tidak menghasilkan nilai (harus divergen), sehingga sisa fungsi bisa memakai binding yang sudah dipastikan cocok.',
    },
    {
      q: 'Kenapa `match` lebih aman daripada rantai `if/else` untuk enum?',
      options: [
        'Karena compiler menolak kalau ada varian yang belum ditangani, termasuk yang baru ditambahkan',
        'Karena `match` dikompilasi menjadi tabel lompatan yang selalu lebih cepat',
        'Karena `if/else` tidak bisa membandingkan varian enum sama sekali',
        'Karena `match` mencoba semua cabang lalu memilih yang paling cocok',
      ],
      answer: 0,
      explain:
        'Pemeriksaan kelengkapan (`exhaustiveness`) membuat varian baru memaksa kode lama diperbarui.',
    },
  ],
}
