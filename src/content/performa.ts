import type { Chapter } from './types'

export const chPerforma: Chapter = {
  number: 18,
  slug: 'performa',
  title: 'Performa: Mengukur, Bukan Menebak',
  subtitle: 'Cara menemukan bagian lambat, mengukur dengan benar, dan memperbaikinya tanpa merusak keterbacaan.',
  summary:
    'Benchmark, alokasi, borrowing vs salinan, iterator, layout data, dan profiling dengan perf/flamegraph.',
  minutes: 34,
  level: 'Veteran',
  goals: [
    'Mengukur waktu eksekusi dengan `Instant` dan benchmark terpisah dari `cargo test`.',
    'Mengurangi alokasi berulang dengan `Vec::with_capacity` dan `Cow`.',
    'Memilih antara generic, `Box`, dan iterator berdasarkan hasil ukur, bukan kebiasaan.',
    'Membaca laporan `perf` dan flamegraph untuk menemukan fungsi panas.',
  ],
  blocks: [
    {
      kind: 'p',
      text: 'Aturan pertama optimasi Rust sama dengan bahasa lain: ukur dulu. Compiler sudah menginline, menghapus bounds check yang tidak perlu, dan mengubah iterator menjadi loop biasa. Optimasi yang ditulis tanpa angka hampir selalu menambah kode tanpa menambah kecepatan.',
    },
    {
      kind: 'callout',
      tone: 'warn',
      title: 'Jangan benchmark mode debug',
      text: '`cargo run` memakai profil `dev` tanpa optimasi. Selalu ukur dengan `--release`, kalau tidak hasilnya bisa sepuluh kali lebih lambat dan menyesatkan.',
    },
    { kind: 'h', text: 'Mengukur waktu dengan Instant' },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use std::time::Instant;

fn jumlah_kuadrat(n: u64) -> u64 {
    (1..=n).map(|x| x * x).sum()
}

fn main() {
    let mulai = Instant::now();
    let hasil = jumlah_kuadrat(1_000);
    let lama = mulai.elapsed();
    println!("hasil = {hasil}");
    println!("butuh {lama:?}");
}`,
      output: 'hasil = 333833500\nbutuh 8.4µs (bergantung mesin)',
    },
    {
      kind: 'p',
      text: '`Instant` untuk pengukuran kasar. Untuk angka yang bisa dibandingkan antar versi, pakai crate `criterion` yang menjalankan pemanasan, mengambil banyak sampel, dan menghitung selang kepercayaan.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'benches/jumlah.rs',
      code: `use criterion::{black_box, criterion_group, criterion_main, Criterion};

fn jumlah_iter(data: &[u64]) -> u64 {
    data.iter().sum()
}

fn jumlah_loop(data: &[u64]) -> u64 {
    let mut total = 0;
    for &x in data {
        total += x;
    }
    total
}

fn bandingkan(c: &mut Criterion) {
    let data: Vec<u64> = (1..=10_000).collect();
    c.bench_function("jumlah iter", |b| b.iter(|| jumlah_iter(black_box(&data))));
    c.bench_function("jumlah loop", |b| b.iter(|| jumlah_loop(black_box(&data))));
}

criterion_group!(benches, bandingkan);
criterion_main!(benches);`,
    },
    {
      kind: 'code',
      lang: 'bash',
      title: 'Terminal',
      code: `# di Cargo.toml: [dev-dependencies] criterion = "0.5"
cargo bench`,
      output:
        'jumlah iter   time: [4.12 µs 4.15 µs 4.19 µs]\njumlah loop   time: [4.13 µs 4.16 µs 4.20 µs]',
    },
    {
      kind: 'p',
      text: 'Hasilnya sering mengejutkan: kedua versi sama cepatnya karena LLVM menghasilkan mesin yang sama. Di situlah gunanya mengukur — kamu tahu versi mana yang layak dipertahankan demi keterbacaan.',
    },
    { kind: 'h', text: 'Alokasi: biaya yang sering tak terlihat' },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    let mut tanpa = Vec::new();
    for i in 0..1_000_000u32 {
        tanpa.push(i);
    }

    let mut dengan = Vec::with_capacity(1_000_000);
    for i in 0..1_000_000u32 {
        dengan.push(i);
    }

    println!("tanpa: len={} kapasitas={}", tanpa.len(), tanpa.capacity());
    println!("dengan: len={} kapasitas={}", dengan.len(), dengan.capacity());
}`,
      output: 'tanpa: len=1000000 kapasitas=1048576\ndengan: len=1000000 kapasitas=1000000',
    },
    {
      kind: 'p',
      text: '`Vec` menumbuhkan kapasitas dengan menggandakan: 4, 8, 16, … sampai melewati satu juta. Setiap pertumbuhan menyalin seluruh isi. Kalau jumlah elemen sudah diketahui, `with_capacity` menghapus sekitar dua puluh alokasi dan salinan.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use std::borrow::Cow;

fn rapikan(teks: &str) -> Cow<'_, str> {
    if teks.contains("  ") {
        Cow::Owned(teks.split_whitespace().collect::<Vec<_>>().join(" "))
    } else {
        Cow::Borrowed(teks)
    }
}

fn main() {
    let a = rapikan("halo dunia");
    let b = rapikan("halo   dunia");
    println!("{} | {}", a, b);
    println!("a meminjam: {}", matches!(a, Cow::Borrowed(_)));
    println!("b meminjam: {}", matches!(b, Cow::Borrowed(_)));
}`,
      output:
        'halo dunia | halo dunia\na meminjam: true\nb meminjam: false',
    },
    {
      kind: 'p',
      text: '`Cow` (copy on write) adalah tipe untuk fungsi yang biasanya mengembalikan data apa adanya tetapi sesekali harus mengubahnya. Tanpa `Cow`, setiap pemanggilan harus mengalokasikan `String` baru walaupun tidak ada yang berubah.',
    },
    { kind: 'h', text: 'Bounds check dan pola akses data' },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn jumlah_indeks(data: &[u32]) -> u64 {
    let mut total = 0u64;
    let mut i = 0;
    while i < data.len() {
        total += data[i] as u64;
        i += 1;
    }
    total
}

fn jumlah_iter(data: &[u32]) -> u64 {
    data.iter().map(|&x| x as u64).sum()
}

fn main() {
    let data: Vec<u32> = (1..=100).collect();
    println!("indeks = {}", jumlah_indeks(&data));
    println!("iter   = {}", jumlah_iter(&data));
}`,
      output: 'indeks = 5050\niter   = 5050',
    },
    {
      kind: 'p',
      text: 'Versi indeks memeriksa batas pada setiap akses `data[i]`; versi iterator tidak, karena panjangnya sudah diketahui saat kompilasi loop. Bounds check jarang menjadi penyebab lambat, tetapi kalau profiling menunjukkan `panic_bounds_check`, tulis ulang bagian itu dengan iterator atau `chunks_exact`.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Susun data sesuai pola akses',
      text: 'Mengubah `Vec<Struct>` menjadi beberapa `Vec` berisi kolom (`struct of arrays`) sering mempercepat kode jauh lebih banyak daripada mengganti algoritma, karena CPU bisa memakai cache secara berurutan.',
    },
    { kind: 'h', text: 'Profiling: perf dan flamegraph' },
    {
      kind: 'code',
      lang: 'bash',
      title: 'Terminal',
      code: `# profil dengan simbol, lalu lihat fungsi teratas
cargo build --release
perf record --call-graph dwarf ./target/release/aplikasi
perf report

# flamegraph (butuh crate flamegraph)
cargo install flamegraph
cargo flamegraph --release`,
    },
    {
      kind: 'p',
      text: 'Flamegraph menunjukkan lebar batang = proporsi waktu. Cari batang lebar yang bukan fungsi `main`, lalu periksa apakah pekerjaan itu perlu diulang, bisa di-cache, atau bisa dipindah ke luar loop.',
    },
    {
      kind: 'table',
      head: ['Gejala', 'Penyebab umum', 'Perbaikan'],
      rows: [
        ['Waktu naik linear pada data besar', 'Alokasi di dalam loop', '`with_capacity`, `Cow`, buffer yang dipakai ulang'],
        ['Fungsi kecil muncul di flamegraph', 'Salinan struct besar', 'Pinjam dengan `&`/`&mut`, jangan `clone`'],
        ['Waktu habis di `memcpy`', '`clone` berlebihan', '`Rc`/`Arc` atau `&str` alih-alih `String`'],
        ['Banyak waktu di `hash`', 'HashMap dengan kunci String', 'Kunci integer, atau hasher yang lebih cepat'],
      ],
    },
    {
      kind: 'exercise',
      title: 'Latihan 1 — Hilangkan alokasi di dalam loop',
      prompt:
        'Fungsi berikut mengalokasikan `String` baru untuk setiap baris: `fn gabung(baris: &[&str]) -> String { baris.iter().map(|b| b.to_string()).collect::<Vec<_>>().join(", ") }`. Tulis ulang supaya hanya satu alokasi, lalu jelaskan kenapa versimu lebih baik.',
      lang: 'rust',
      solution: `fn gabung(baris: &[&str]) -> String {
    // hitung panjang akhir sekali, lalu satu alokasi
    let perkiraan: usize = baris.iter().map(|b| b.len() + 2).sum();
    let mut hasil = String::with_capacity(perkiraan);
    for (i, b) in baris.iter().enumerate() {
        if i > 0 {
            hasil.push_str(", ");
        }
        hasil.push_str(b);
    }
    hasil
}

fn main() {
    println!("{}", gabung(&["a", "b", "c"]));
}`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 2 — Pilih struktur data dengan angka',
      prompt:
        'Kamu punya fungsi yang memanggil `contains` pada `Vec<u32>` berisi 100.000 angka dan dipanggil 10.000 kali. Ukur versi `Vec` dan versi `HashSet` dengan `Instant`, lalu tulis kesimpulan: struktur mana yang kamu pakai dan berapa kali lebih cepat?',
      lang: 'rust',
      solution: `use std::collections::HashSet;
use std::time::Instant;

fn main() {
    let data: Vec<u32> = (0..100_000).collect();
    let set: HashSet<u32> = data.iter().copied().collect();
    let cari: Vec<u32> = (0..10_000).map(|i| i * 7).collect();

    let t0 = Instant::now();
    let a = cari.iter().filter(|x| data.contains(x)).count();
    let lama_vec = t0.elapsed();

    let t1 = Instant::now();
    let b = cari.iter().filter(|x| set.contains(x)).count();
    let lama_set = t1.elapsed();

    println!("vec={a} dalam {lama_vec:?}");
    println!("set={b} dalam {lama_set:?}");
}`,
    },
  ],
  quiz: [
    {
      q: 'Kenapa benchmark harus dijalankan dengan `--release`?',
      options: [
        'Karena tanpa optimasi angkanya jauh lebih lambat dan tidak mewakili produksi',
        'Karena `cargo bench` menolak berjalan dengan profil dev',
        'Karena profil dev mematikan `Instant` dan pencatat waktu lain',
        'Karena mode release menjalankan kode di beberapa thread sekaligus',
      ],
      answer: 0,
      explain:
        'Profil `dev` mengompilasi tanpa optimasi dan dengan debug assertion, jadi angkanya bisa belasan kali lebih lambat.',
    },
    {
      q: 'Apa fungsi `Vec::with_capacity(1_000_000)` dibanding `Vec::new()`?',
      options: [
        'Memesan memorinya sekali di awal supaya tidak ada realokasi saat diisi',
        'Membatasi isi vektor supaya tidak pernah lebih dari satu juta',
        'Mengisi vektor dengan satu juta nilai bawaan yang siap ditimpa',
        'Menyimpan isi vektor di stack supaya lebih cepat dibaca',
      ],
      answer: 0,
      explain:
        'Kapasitas awal yang tepat menghapus rangkaian pertumbuhan 4, 8, 16, … yang menyalin seluruh isi setiap kali.',
    },
    {
      q: 'Kapan `Cow<\'_, str>` paling berguna?',
      options: [
        'Saat hasilnya biasanya sama dengan masukan dan jarang diubah',
        'Saat fungsinya selalu mengubah teks yang diterimanya',
        'Saat teksnya harus dibagi ke beberapa thread sekaligus',
        'Saat panjang teksnya sudah diketahui sejak kompilasi',
      ],
      answer: 0,
      explain:
        '`Cow` meminjam (`Borrowed`) selama tidak ada perubahan dan baru mengalokasikan `Owned` ketika benar-benar perlu.',
    },
    {
      q: 'Kenapa versi loop dengan indeks bisa lebih lambat daripada iterator?',
      options: [
        'Karena setiap `data[i]` bisa memeriksa batas lagi',
        'Karena indeks memaksa vektornya disalin di setiap putaran',
        'Karena iterator otomatis membagi pekerjaan ke beberapa thread',
        'Karena loop berindeks tidak pernah bisa di-inline oleh compiler',
      ],
      answer: 0,
      explain:
        'Akses indeks memicu bounds check; iterasi lewat `iter()` memberi compiler informasi panjang yang cukup untuk menghapusnya.',
    },
    {
      q: 'Apa yang ditunjukkan lebar batang pada flamegraph?',
      options: [
        'Porsi waktu yang dihabiskan fungsi itu, termasuk fungsi yang dipanggilnya',
        'Urutan waktu, dari fungsi yang pertama dipanggil sampai terakhir',
        'Banyaknya memori yang dialokasikan oleh fungsi itu',
        'Berapa kali fungsi itu dipanggil selama pengukuran',
      ],
      answer: 0,
      explain:
        'Sumbu horizontal flamegraph adalah waktu; batang lebar berarti fungsi itu memakan porsi waktu terbesar.',
    },
    {
      q: 'Apa langkah pertama yang benar sebelum mengoptimasi kode Rust?',
      options: [
        'Mengukur dulu bagian mana yang lambat',
        'Menambahkan `#[inline(always)]` pada fungsi yang sering dipanggil',
        'Mengganti `String` dengan `&str` di seluruh kode',
        'Menulis ulang bagian terpanas dengan `unsafe` lalu membandingkannya',
      ],
      answer: 0,
      explain:
        'Tanpa angka, optimasi hanya menambah kompleksitas. Ukur, temukan fungsi panas, baru ubah bagian itu.',
    },
  ],
}
