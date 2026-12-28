import type { Chapter } from './types'

export const chStrukturData: Chapter = {
  number: 29,
  slug: 'struktur-data',
  title: 'Struktur Data di Rust',
  subtitle: 'Linked list, stack, queue, BST, dan graph di bahasa yang tidak punya pointer bebas — plus kapan cukup memakai std.',
  summary:
    'Linked list dengan Box dan Option, stack Vec dan queue VecDeque, binary search tree, graph adjacency dengan BFS/DFS, iterator adaptor sendiri, dan batas std.',
  minutes: 40,
  level: 'Veteran',
  goals: [
    'Membangun linked list rekursif dengan `Box` dan `Option` serta mengenali batasnya.',
    'Memilih `Vec`, `VecDeque`, `BTreeMap`, atau `BinaryHeap` sesuai pola akses.',
    'Mengimplementasikan BST dan graph beserta penelusurannya.',
    'Menulis iterator sendiri yang bekerja dengan adaptor seperti `map` dan `filter`.',
  ],
  blocks: [
    {
      kind: 'p',
      text: 'Tukang kayu punya rak khusus untuk setiap potongan: kayu panjang disandarkan, sekrup di kotak bersekat, paku di ember. Menaruh semuanya di satu tumpukan tetap bisa, tetapi mengambilnya lambat. Struktur data adalah rak seperti itu — bentuk penyimpanan menentukan biaya setiap operasi. Di Rust, pilihan itu juga menyangkut siapa memiliki data: `Box` memindahkan kepemilikan ke heap, `Option` menyatakan kekosongan, dan pinjaman menentukan siapa boleh membaca saat data berubah.',
    },
    {
      kind: 'table',
      head: ['Kebutuhan', 'Struktur', 'Biaya khas'],
      rows: [
        ['Akses indeks cepat', '`Vec<T>`', 'baca O(1), sisip tengah O(n)'],
        ['Tambah/hapus dua ujung', '`VecDeque<T>`', 'O(1)'],
        ['Cari berdasarkan kunci', '`HashMap` / `BTreeMap`', 'O(1) rata-rata / O(log n)'],
        ['Selalu ambil terbesar', '`BinaryHeap<T>`', 'O(log n)'],
        ['Riwayat undo', 'stack (`Vec`)', 'O(1)'],
        ['Antrean tugas', 'queue (`VecDeque`)', 'O(1)'],
        ['Data bercabang', 'tree', 'tergantung keseimbangan'],
        ['Relasi antar simpul', 'graph', 'tergantung representasi'],
      ],
    },
    { kind: 'h', text: 'Linked list dengan Box dan Option' },
    {
      kind: 'p',
      text: 'Linked list adalah rantai simpul: setiap simpul menyimpan nilai dan menunjuk simpul berikutnya. Karena panjangnya tidak diketahui saat kompilasi, simpul berikutnya diletakkan di heap lewat `Box`, dan "tidak ada lagi" dinyatakan dengan `Option`. Bentuk rekursif inilah yang paling langsung memetakan ide list ke tipe Rust.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `#[derive(Debug)]
enum Daftar {
    Kosong,
    Simpul(i32, Box<Daftar>),
}

impl Daftar {
    fn baru() -> Self {
        Daftar::Kosong
    }

    fn tambah_depan(self, nilai: i32) -> Self {
        Daftar::Simpul(nilai, Box::new(self))
    }

    fn panjang(&self) -> usize {
        match self {
            Daftar::Kosong => 0,
            Daftar::Simpul(_, sisa) => 1 + sisa.panjang(),
        }
    }

    fn jumlah(&self) -> i32 {
        match self {
            Daftar::Kosong => 0,
            Daftar::Simpul(n, sisa) => n + sisa.jumlah(),
        }
    }
}

fn main() {
    let d = Daftar::baru().tambah_depan(1).tambah_depan(2).tambah_depan(3);
    println!("{d:?}");
    println!("panjang = {}", d.panjang());
    println!("jumlah  = {}", d.jumlah());
}`,
      output: `Simpul(3, Simpul(2, Simpul(1, Kosong)))
panjang = 3
jumlah  = 6`,
    },
    {
      kind: 'callout',
      tone: 'warn',
      title: 'Rekursi di Drop bisa meluap',
      text: 'Melepas list sepanjang satu juta simpul menjalankan `Drop` secara rekursif dan bisa menghabiskan stack. Untuk list panjang, tulis `Drop` manual yang melepas simpul satu per satu dalam loop, atau — lebih baik — pakai `Vec`/`VecDeque`.',
    },
    {
      kind: 'p',
      text: 'Bentuk `enum` dengan `Box` mudah dibaca tetapi tidak efisien untuk penyisipan di tengah, karena kamu butuh pinjaman mutable ke simpul sebelumnya. Di sinilah Rust terasa berbeda dari C: kamu tidak bisa menyimpan dua pinjaman mutable ke rantai yang sama. Solusi yang lazim adalah indeks ke `Vec` (arena) atau `Rc<RefCell<_>>` untuk struktur yang dibagi — dengan biaya pemeriksaan runtime.',
    },
    { kind: 'h', text: 'Stack dan queue dengan Vec dan VecDeque' },
    {
      kind: 'p',
      text: 'Stack (LIFO) sudah menjadi `Vec`: `push` dan `pop` bekerja di ujung yang sama, keduanya O(1). Queue (FIFO) butuh dua ujung, dan `Vec` buruk untuk itu — `remove(0)` menggeser seluruh isi. `VecDeque` adalah buffer melingkar yang memberi `push_back` dan `pop_front` dalam O(1).',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use std::collections::VecDeque;

fn main() {
    let mut tumpukan: Vec<i32> = Vec::new();
    tumpukan.push(1);
    tumpukan.push(2);
    tumpukan.push(3);
    println!("pop   = {:?}", tumpukan.pop());
    println!("sisa  = {tumpukan:?}");

    let mut antrean: VecDeque<i32> = VecDeque::new();
    antrean.push_back(1);
    antrean.push_back(2);
    antrean.push_back(3);
    println!("depan = {:?}", antrean.pop_front());
    println!("sisa  = {antrean:?}");

    let mut prioritas = std::collections::BinaryHeap::new();
    for n in [5, 1, 9, 3] {
        prioritas.push(n);
    }
    println!("terbesar = {:?}", prioritas.pop());
    println!("sisa     = {:?}", prioritas.into_sorted_vec());
}`,
      output: `pop   = Some(3)
sisa  = [1, 2]
depan = Some(1)
sisa  = [2, 3]
terbesar = Some(9)
sisa     = [1, 3, 5]`,
    },
    {
      kind: 'p',
      text: '`BinaryHeap` adalah max-heap: `pop` selalu mengembalikan yang terbesar. Untuk min-heap, bungkus nilai dengan pembanding terbalik (`Reverse`) atau simpan negatifnya untuk angka. `into_sorted_vec` mengembalikan isi dalam urutan menaik.',
    },
    { kind: 'h', text: 'Binary search tree' },
    {
      kind: 'p',
      text: 'BST menyimpan nilai lebih kecil di kiri dan lebih besar di kanan. Pencarian, penyisipan, dan penghapusan berbiaya O(log n) **bila pohon seimbang**; masukan yang sudah urut membuatnya menjadi rantai O(n). Implementasi di bawah memakai `Option<Box<Simpul>>` dan loop untuk penyisipan, sehingga tidak menumpuk stack.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `#[derive(Debug, Default)]
struct Pohon {
    akar: Option<Box<Simpul>>,
}

#[derive(Debug)]
struct Simpul {
    nilai: i32,
    kiri: Option<Box<Simpul>>,
    kanan: Option<Box<Simpul>>,
}

impl Pohon {
    fn sisip(&mut self, nilai: i32) {
        let mut kini = &mut self.akar;
        while let Some(s) = kini {
            if nilai == s.nilai {
                return; // sudah ada
            }
            kini = if nilai < s.nilai { &mut s.kiri } else { &mut s.kanan };
        }
        *kini = Some(Box::new(Simpul { nilai, kiri: None, kanan: None }));
    }

    fn berisi(&self, nilai: i32) -> bool {
        let mut kini = &self.akar;
        while let Some(s) = kini {
            if nilai == s.nilai {
                return true;
            }
            kini = if nilai < s.nilai { &s.kiri } else { &s.kanan };
        }
        false
    }

    fn inorder(&self) -> Vec<i32> {
        fn jalan(s: &Option<Box<Simpul>>, hasil: &mut Vec<i32>) {
            if let Some(simpul) = s {
                jalan(&simpul.kiri, hasil);
                hasil.push(simpul.nilai);
                jalan(&simpul.kanan, hasil);
            }
        }
        let mut hasil = Vec::new();
        jalan(&self.akar, &mut hasil);
        hasil
    }
}

fn main() {
    let mut p = Pohon::default();
    for n in [8, 3, 10, 1, 6, 14, 6] {
        p.sisip(n);
    }
    println!("inorder = {:?}", p.inorder());
    println!("ada 6   = {}", p.berisi(6));
    println!("ada 7   = {}", p.berisi(7));
}`,
      output: `inorder = [1, 3, 6, 8, 10, 14]
ada 6   = true
ada 7   = false`,
    },
    {
      kind: 'p',
      text: 'Hasil `inorder` selalu terurut — itu sifat BST. Nilai 6 yang disisipkan dua kali diabaikan, jadi pohon ini bertindak sebagai himpunan. Untuk himpunan terurut dengan jaminan seimbang, `BTreeSet` di std sudah melakukan pekerjaan yang sama dan lebih cepat.',
    },
    { kind: 'h', text: 'Graph: adjacency list dan BFS/DFS' },
    {
      kind: 'p',
      text: 'Graph punya simpul dan sisi. Representasi paling praktis adalah adjacency list: `HashMap` dari simpul ke daftar tetangganya. BFS memakai queue dan menemukan jalur dengan sisi paling sedikit; DFS memakai stack (atau rekursi) dan cocok untuk menelusuri seluruh cabang.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use std::collections::{HashMap, HashSet, VecDeque};

fn bfs(graf: &HashMap<&str, Vec<&str>>, mulai: &str) -> Vec<String> {
    let mut dilihat = HashSet::new();
    let mut antre = VecDeque::new();
    let mut urutan = Vec::new();

    dilihat.insert(mulai.to_string());
    antre.push_back(mulai.to_string());

    while let Some(kini) = antre.pop_front() {
        urutan.push(kini.clone());
        if let Some(tetangga) = graf.get(kini.as_str()) {
            for t in tetangga {
                if dilihat.insert((*t).to_string()) {
                    antre.push_back((*t).to_string());
                }
            }
        }
    }
    urutan
}

fn dfs(graf: &HashMap<&str, Vec<&str>>, mulai: &str) -> Vec<String> {
    let mut dilihat = HashSet::new();
    let mut tumpukan = vec![mulai.to_string()];
    let mut urutan = Vec::new();

    while let Some(kini) = tumpukan.pop() {
        if !dilihat.insert(kini.clone()) {
            continue;
        }
        urutan.push(kini.clone());
        if let Some(tetangga) = graf.get(kini.as_str()) {
            for t in tetangga {
                if !dilihat.contains(*t) {
                    tumpukan.push((*t).to_string());
                }
            }
        }
    }
    urutan
}

fn main() {
    let mut graf: HashMap<&str, Vec<&str>> = HashMap::new();
    graf.insert("a", vec!["b", "c"]);
    graf.insert("b", vec!["d"]);
    graf.insert("c", vec!["d", "e"]);
    graf.insert("d", vec![]);
    graf.insert("e", vec!["a"]);

    println!("bfs = {}", bfs(&graf, "a").join(" -> "));
    println!("dfs = {}", dfs(&graf, "a").join(" -> "));
}`,
      output: `bfs = a -> b -> c -> d -> e
dfs = a -> c -> e -> d -> b`,
    },
    {
      kind: 'p',
      text: 'Perhatikan hasil DFS bergantung pada urutan tetangga dan cara stack bekerja: anak terakhir yang dimasukkan dikunjungi lebih dulu, sehingga `a` membuka `c` sebelum `b`. Graph ini juga punya siklus `a → c → e → a`; `dilihat` mencegah loop tak berujung. Tanpa himpunan itu, program akan berputar selamanya.',
    },
    {
      kind: 'table',
      head: ['Tugas', 'Algoritma', 'Struktur bantu'],
      rows: [
        ['Jalur tersedikit sisi', 'BFS', '`VecDeque`'],
        ['Telusuri semua cabang', 'DFS', 'stack / rekursi'],
        ['Urutkan dependensi', 'topological sort', 'DFS + status 3 warna'],
        ['Jarak berbobot', 'Dijkstra', '`BinaryHeap`'],
        ['Komponen terhubung', 'BFS berulang', '`HashSet` simpul'],
      ],
    },
    { kind: 'h', text: 'Iterator adaptor buatan sendiri' },
    {
      kind: 'p',
      text: 'Iterator di Rust hanyalah tipe yang punya `next()`. Begitu kamu mengimplementasikannya, seluruh adaptor std — `map`, `filter`, `take`, `collect` — langsung tersedia gratis. Ini contoh paling bersih bahwa trait adalah kontrak, bukan sekadar pengelompokan fungsi.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `struct Genap<'a> {
    data: &'a [i32],
    i: usize,
}

impl<'a> Iterator for Genap<'a> {
    type Item = i32;

    fn next(&mut self) -> Option<i32> {
        while self.i < self.data.len() {
            let nilai = self.data[self.i];
            self.i += 1;
            if nilai % 2 == 0 {
                return Some(nilai);
            }
        }
        None
    }
}

fn main() {
    let data = [1, 2, 3, 4, 5, 6];

    let semua: Vec<i32> = Genap { data: &data, i: 0 }.collect();
    println!("semua  = {semua:?}");

    let dikali: Vec<i32> = Genap { data: &data, i: 0 }.map(|n| n * 10).collect();
    println!("dikali = {dikali:?}");

    let jumlah: i32 = Genap { data: &data, i: 0 }.filter(|n| *n > 2).sum();
    println!("jumlah = {jumlah}");
}`,
      output: `semua  = [2, 4, 6]
dikali = [20, 40, 60]
jumlah = 10`,
    },
    {
      kind: 'p',
      text: 'Iterator bersifat *lazy*: tidak ada yang dihitung sampai `collect` atau `sum` meminta. Itu sebabnya `Genap` murah dibuat berkali-kali. Bila kamu butuh ukuran tanpa mengonsumsi, implementasikan juga `size_hint` untuk membantu `collect` menyiapkan kapasitas.',
    },
    { kind: 'h', text: 'Kapan std sudah cukup' },
    {
      kind: 'p',
      text: 'Menulis struktur data sendiri adalah latihan yang bagus dan jarang perlu di produksi. Pustaka standar sudah berisi struktur yang teruji, dan crate komunitas menutup sisanya. Tulis sendiri hanya bila kamu butuh sesuatu yang benar-benar berbeda — atau saat belajar, seperti bab ini.',
    },
    {
      kind: 'table',
      head: ['Kebutuhan', 'Yang dipakai', 'Catatan'],
      rows: [
        ['Antrean', '`VecDeque`', 'jangan `Vec::remove(0)`'],
        ['Prioritas', '`BinaryHeap`', 'max-heap; `Reverse` untuk min'],
        ['Himpunan terurut', '`BTreeSet`', 'iterasi selalu terurut'],
        ['Peta terurut', '`BTreeMap`', 'rentang kunci mudah'],
        ['Graph', '`petgraph`', 'algoritma siap pakai'],
        ['Indeks stabil', '`slotmap`', 'id tetap walau data dihapus'],
        ['Urutan penyisipan', '`indexmap`', 'peta yang menjaga urutan masuk'],
        ['Pohon umum', '`indextree` / arena `Vec`', 'hindari `Rc<RefCell<_>>` berlebihan'],
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Ukur sebelum mengganti',
      text: '`HashMap` dengan hasher default aman terhadap serangan tetapi bukan yang tercepat. Sebelum mengganti ke hasher lain, ukur dulu: sering kali biaya sebenarnya ada di alokasi dan I/O, bukan di pencarian. Kriteria yang berguna adalah jumlah operasi, ukuran data, dan pola akses — bukan nama struktur yang terdengar canggih.',
    },
    {
      kind: 'exercise',
      title: 'Latihan 1 — Balik linked list',
      prompt:
        'Tambahkan metode `fn balik(self) -> Daftar` pada `Daftar` yang membalik urutan simpul tanpa mengkloning nilai. Uji dengan `1, 2, 3` lalu cetak bentuk `Debug` dan jumlahnya.',
      lang: 'rust',
      solution: `#[derive(Debug)]
enum Daftar {
    Kosong,
    Simpul(i32, Box<Daftar>),
}

impl Daftar {
    fn tambah_depan(self, nilai: i32) -> Self {
        Daftar::Simpul(nilai, Box::new(self))
    }

    fn balik(self) -> Daftar {
        let mut hasil = Daftar::Kosong;
        let mut sisa = self;
        while let Daftar::Simpul(nilai, berikut) = sisa {
            hasil = Daftar::Simpul(nilai, Box::new(hasil));
            sisa = *berikut;
        }
        hasil
    }

    fn jumlah(&self) -> i32 {
        match self {
            Daftar::Kosong => 0,
            Daftar::Simpul(n, sisa) => n + sisa.jumlah(),
        }
    }
}

fn main() {
    let d = Daftar::Kosong.tambah_depan(1).tambah_depan(2).tambah_depan(3);
    let b = d.balik();
    println!("{b:?}");
    println!("jumlah = {}", b.jumlah());
}`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 2 — Kedalaman maksimum BST',
      prompt:
        'Tambahkan metode `fn kedalaman(&self) -> usize` pada `Pohon` yang mengembalikan jumlah simpul pada jalur terpanjang dari akar. Uji dengan pohon dari materi dan dengan pohon yang diisi berurutan 1 sampai 5 (harus menjadi rantai).',
      lang: 'rust',
      solution: `#[derive(Debug, Default)]
struct Pohon {
    akar: Option<Box<Simpul>>,
}

#[derive(Debug)]
struct Simpul {
    nilai: i32,
    kiri: Option<Box<Simpul>>,
    kanan: Option<Box<Simpul>>,
}

impl Pohon {
    fn sisip(&mut self, nilai: i32) {
        let mut kini = &mut self.akar;
        while let Some(s) = kini {
            if nilai == s.nilai {
                return; // sudah ada
            }
            kini = if nilai < s.nilai { &mut s.kiri } else { &mut s.kanan };
        }
        *kini = Some(Box::new(Simpul { nilai, kiri: None, kanan: None }));
    }

    fn kedalaman(&self) -> usize {
        fn hitung(s: &Option<Box<Simpul>>) -> usize {
            match s {
                None => 0,
                Some(simpul) => 1 + hitung(&simpul.kiri).max(hitung(&simpul.kanan)),
            }
        }
        hitung(&self.akar)
    }
}

fn main() {
    let mut p = Pohon::default();
    for n in [8, 3, 10, 1, 6, 14] {
        p.sisip(n);
    }
    println!("seimbang = {}", p.kedalaman());

    let mut q = Pohon::default();
    for n in 1..=5 {
        q.sisip(n);
    }
    println!("rantai   = {}", q.kedalaman());
}`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 3 — Hitung komponen terhubung',
      prompt:
        'Untuk graph tak berarah yang mungkin terpecah, tulis `fn komponen(graf: &HashMap<&str, Vec<&str>>) -> usize` yang mengembalikan jumlah komponen terhubung. Gunakan BFS/DFS dan `HashSet` simpul yang sudah dilihat. Uji dengan graph tiga simpul terhubung dan satu simpul terisolasi.',
      lang: 'rust',
      solution: `use std::collections::{HashMap, HashSet};

fn komponen(graf: &HashMap<&str, Vec<&str>>) -> usize {
    let mut dilihat: HashSet<&str> = HashSet::new();
    let mut jumlah = 0;

    for &mulai in graf.keys() {
        if dilihat.contains(mulai) {
            continue;
        }
        jumlah += 1;
        let mut tumpukan = vec![mulai];
        while let Some(kini) = tumpukan.pop() {
            if !dilihat.insert(kini) {
                continue;
            }
            if let Some(tetangga) = graf.get(kini) {
                for t in tetangga {
                    if !dilihat.contains(*t) {
                        tumpukan.push(t);
                    }
                }
            }
        }
    }
    jumlah
}

fn main() {
    let mut graf: HashMap<&str, Vec<&str>> = HashMap::new();
    graf.insert("a", vec!["b"]);
    graf.insert("b", vec!["a", "c"]);
    graf.insert("c", vec!["b"]);
    graf.insert("d", vec![]);

    println!("komponen = {}", komponen(&graf));
}`,
    },
  ],
  quiz: [
    {
      q: 'Kenapa simpul berikutnya pada linked list disimpan dalam `Box`?',
      options: [
        'Karena tanpa `Box` ukuran simpulnya tidak terhingga',
        'Karena `Box` membuat simpulnya bisa dimiliki beberapa variabel',
        'Karena simpul di heap lebih cepat dibaca daripada di stack',
        'Karena `Option` hanya bisa membungkus tipe yang berupa penunjuk',
      ],
      answer: 0,
      explain:
        '`Box` memberi ukuran tetap pada tipe rekursif dan memindahkan isinya ke heap, sehingga `Simpul` tidak perlu tahu besar dirinya sendiri.',
    },
    {
      q: 'Struktur mana yang tepat untuk antrean FIFO dengan tambah dan ambil di dua ujung?',
      options: ['`VecDeque`', '`Vec`', '`BinaryHeap`', '`BTreeMap`'],
      answer: 0,
      explain:
        '`VecDeque` adalah buffer melingkar: `push_back` dan `pop_front` keduanya O(1). `Vec::remove(0)` menggeser seluruh isi.',
    },
    {
      q: 'Apa yang dikembalikan `BinaryHeap::pop` pada heap berisi 5, 1, 9, 3?',
      options: [
        '`Some(9)`, yang terbesar',
        '`Some(3)`, yang terakhir dimasukkan',
        '`Some(1)`, yang terkecil',
        '`Some(5)`, yang pertama dimasukkan',
      ],
      answer: 0,
      explain:
        '`BinaryHeap` adalah max-heap, jadi yang terbesar keluar lebih dulu. Untuk min-heap, bungkus dengan `Reverse`.',
    },
    {
      q: 'Apa yang terjadi bila BST diisi nilai yang sudah terurut menaik?',
      options: [
        'Pohonnya menjadi rantai dan pencarian menjadi O(n)',
        'Pohonnya menyeimbangkan diri supaya tetap O(log n)',
        'Penyisipan ditolak setelah nilai yang kedua',
        'Nilai terbesar naik menjadi akar yang baru',
      ],
      answer: 0,
      explain:
        'Setiap nilai baru selalu masuk ke kanan, sehingga tinggi pohon sama dengan jumlah simpul. Itu sebabnya `BTreeMap`/`BTreeSet` lebih aman.',
    },
    {
      q: 'Hasil penelusuran inorder BST selalu?',
      options: ['Terurut menaik', 'Terurut menurun', 'Acak', 'Sama dengan urutan penyisipan'],
      answer: 0,
      explain:
        'Inorder mengunjungi kiri, simpul, kanan. Karena kiri lebih kecil dan kanan lebih besar, hasilnya terurut.',
    },
    {
      q: 'Kenapa BFS memakai `VecDeque` sedangkan DFS memakai stack?',
      options: [
        'BFS memproses simpul tertua dulu, DFS yang terbaru dulu',
        'BFS mencari yang terdekat lebih dulu, jadi antreannya harus terurut',
        'DFS mengunjungi simpul dua kali, dan stack mencegah pengulangan itu',
        'BFS butuh akses acak ke tengah antrean, sedangkan DFS tidak',
      ],
      answer: 0,
      explain:
        'Antrean memberi urutan per lapisan (jarak tersedikit), sedangkan stack menyelami satu cabang sampai habis.',
    },
    {
      q: 'Apa yang wajib dilakukan saat menelusuri graph yang punya siklus?',
      options: [
        'Mencatat simpul yang sudah dikunjungi supaya tidak berputar selamanya',
        'Mengurutkan semua simpul sebelum penelusuran dimulai',
        'Menghapus sisi yang sudah dilewati dari graph aslinya',
        'Membatasi kedalaman sebanyak jumlah sisi pada graph',
      ],
      answer: 0,
      explain:
        'Tanpa `HashSet` simpul yang dilihat, siklus membuat penelusuran mengulang simpul yang sama tanpa akhir.',
    },
    {
      q: 'Apa yang didapat iterator buatan sendiri setelah `impl Iterator`?',
      options: [
        'Semua adaptor seperti `map`, `filter`, dan `take`',
        'Akses elemen lewat indeks seperti pada `Vec`',
        'Kemampuan ditelusuri mundur dengan `rev`',
        'Pengurutan otomatis lewat method `sort`',
      ],
      answer: 0,
      explain:
        'Adaptor std adalah metode default pada trait `Iterator`. Begitu `next` ada, semuanya tersedia tanpa biaya tambahan.',
    },
  ],
}
