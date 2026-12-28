import type { Chapter } from './types'

export const chSmartPointer: Chapter = {
  number: 12,
  slug: 'smart-pointer',
  title: 'Smart Pointer: Box, Rc, RefCell',
  subtitle: 'Kepemilikan yang lebih luwes: tumpukan ke heap, pemilik bersama, dan mutasi di dalam data bersama.',
  summary:
    'Kapan memakai Box, Rc, RefCell, Cell, dan Weak; bagaimana Deref dan Drop bekerja; serta jebakan borrow runtime.',
  minutes: 34,
  level: 'Mahir',
  goals: [
    'Memakai `Box<T>` untuk data rekursif dan trait object.',
    'Membagi kepemilikan dengan `Rc<T>` dan membaca `strong_count`.',
    'Mengubah data di dalam `Rc` dengan `RefCell<T>` dan mengenali panik borrow.',
    'Membedakan `Cell`, `RefCell`, `Rc`, dan `Weak`, serta tahu mengapa `Rc` bukan `Send`.',
  ],
  blocks: [
    { kind: 'h', text: 'Kenapa ini penting' },
    {
      kind: 'p',
      text: 'Bayangkan tiga orang ingin memakai satu unit mobil. Dengan aturan kepemilikan biasa, hanya satu yang boleh memegang kunci dan yang lain harus menunggu. `Box` seperti **mengganti mobil dengan nomor gudang**: barangnya dipindah ke tempat yang ukurannya sudah pasti, jadi mobil bisa menunjuk gudang lain tanpa ukurannya membesar tanpa batas. `Rc` seperti **mendaftarkan beberapa pemilik kunci** dan mencatat jumlahnya; mobil baru dibuang ketika pemilik terakhir pergi. `RefCell` seperti **buku pinjam di meja**: tidak ada pemeriksa saat kompilasi, tapi siapa pun yang meminjam harus mencatatnya, dan buku itu bisa menolak (panic) kalau aturannya dilanggar.',
    },
    {
      kind: 'p',
      text: 'Bab ini tentang kapan aturan kepemilikan Rust terlalu ketat untuk masalahmu, dan alat resmi untuk melonggarkannya **tanpa** kehilangan keamanan memori.',
    },
    {
      kind: 'table',
      head: ['Tipe', 'Gunanya', 'Cek kapan', 'Bisa dipakai lintas thread?'],
      rows: [
        ['`Box<T>`', 'Satu pemilik, data di heap', 'Kompilasi', 'Ya, kalau `T: Send`'],
        ['`Rc<T>`', 'Banyak pemilik, hanya baca', 'Kompilasi (+ penghitung runtime)', 'Tidak'],
        ['`Arc<T>`', 'Banyak pemilik lintas thread', 'Kompilasi (+ atomik)', 'Ya, kalau `T: Send + Sync`'],
        ['`Cell<T>`', 'Mutasi nilai `Copy` tanpa borrow', 'Runtime (pindah nilai)', 'Tidak'],
        ['`RefCell<T>`', 'Mutasi di balik `&self`', 'Runtime (panic)', 'Tidak'],
        ['`Weak<T>`', 'Referensi tanpa ikut memiliki', 'Runtime (`upgrade`)', 'Mengikuti `Rc`'],
      ],
    },
    { kind: 'h', text: 'Box: satu pemilik di heap' },
    {
      kind: 'p',
      text: '`Box<T>` memindahkan nilai ke heap dan menyimpan penunjuk berukuran tetap di stack. Nilainya tetap punya satu pemilik, jadi aturan borrow biasa berlaku. Tidak ada biaya tambahan selain satu alokasi.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `fn main() {
    let kotak = Box::new(42);
    println!("nilai = {}", *kotak);

    let besar = Box::new([0u8; 1024]);
    println!("elemen terakhir = {}", besar[1023]);
}`,
      output: `nilai = 42
elemen terakhir = 0`,
    },
    {
      kind: 'p',
      text: 'Kasus paling penting: tipe rekursif. Tanpa `Box`, compiler akan bertanya "berapa ukuran `List`?" dan jawabannya tidak pernah selesai. Dengan `Box`, ukurannya pasti sebesar satu penunjuk.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'Enum rekursif',
      code: `enum List {
    Node(i32, Box<List>),
    Nil,
}

fn jumlah(list: &List) -> i32 {
    match list {
        List::Nil => 0,
        List::Node(nilai, sisa) => nilai + jumlah(sisa),
    }
}

fn main() {
    let list = List::Node(
        1,
        Box::new(List::Node(2, Box::new(List::Node(3, Box::new(List::Nil))))),
    );
    println!("jumlah = {}", jumlah(&list));
}`,
      output: `jumlah = 6`,
    },
    {
      kind: 'callout',
      tone: 'warn',
      title: 'Kalau salah: enum rekursif tanpa Box',
      text: 'Menulis `Node(i32, List)` menghasilkan `error[E0072]: recursive type List has infinite size` dan saran `insert some indirection (e.g., a Box or a &)`. Pesan ini muncul karena setiap nilai harus punya ukuran yang diketahui saat kompilasi.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'Box untuk trait object',
      code: `trait Suara {
    fn bunyi(&self) -> String;
}

struct Kucing;
struct Anjing;

impl Suara for Kucing {
    fn bunyi(&self) -> String {
        "meong".to_string()
    }
}

impl Suara for Anjing {
    fn bunyi(&self) -> String {
        "guk".to_string()
    }
}

fn main() {
    let hewan: Vec<Box<dyn Suara>> = vec![Box::new(Kucing), Box::new(Anjing)];
    for h in &hewan {
        println!("{}", h.bunyi());
    }
}`,
      output: `meong
guk`,
    },
    { kind: 'h', text: 'Rc: pemilik bersama' },
    {
      kind: 'p',
      text: '`Rc<T>` (reference counted) menyimpan jumlah pemilik. Setiap `Rc::clone` menambah hitungan, setiap `drop` menguranginya, dan isi dibebaskan saat hitungan mencapai nol. Yang dibagikan hanya kepemilikan, **bukan** kemampuan mengubah: `Rc` hanya memberi `&T`.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use std::rc::Rc;

fn main() {
    let a = Rc::new(String::from("data bersama"));
    println!("pemilik = {}", Rc::strong_count(&a));

    let b = Rc::clone(&a);
    let c = Rc::clone(&a);
    println!("pemilik = {}", Rc::strong_count(&a));
    println!("{b} / {c}");

    drop(c);
    println!("pemilik = {}", Rc::strong_count(&a));
}`,
      output: `pemilik = 1
pemilik = 3
data bersama / data bersama
pemilik = 2`,
    },
    {
      kind: 'p',
      text: '`Rc::clone(&a)` bukan menyalin data, hanya menaikkan hitungan. Inilah cara berbagi bagian data: dua struktur berbeda boleh menunjuk ekor daftar yang sama.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'Dua daftar berbagi ekor',
      code: `use std::rc::Rc;

#[derive(Debug)]
enum List {
    Node(i32, Rc<List>),
    Nil,
}

fn main() {
    let ekor = Rc::new(List::Node(3, Rc::new(List::Nil)));
    let a = List::Node(1, Rc::clone(&ekor));
    let b = List::Node(2, Rc::clone(&ekor));

    println!("a = {:?}", a);
    println!("b = {:?}", b);
    println!("pemilik ekor = {}", Rc::strong_count(&ekor));
}`,
      output: `a = Node(1, Node(3, Nil))
b = Node(2, Node(3, Nil))
pemilik ekor = 3`,
    },
    { kind: 'h', text: 'RefCell: aturan borrow yang dicek saat runtime' },
    {
      kind: 'p',
      text: '`RefCell<T>` memberi dua method: `borrow()` (banyak `&T` sekaligus) dan `borrow_mut()` (satu `&mut T`, tanpa `&` lain). Aturan yang biasa dicek compiler sekarang dicatat di dalam sel dan diperiksa saat program berjalan. Melanggar berarti panic, bukan error kompilasi.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'Mutasi lewat referensi immutable',
      code: `use std::cell::RefCell;

fn tambah(sel: &RefCell<i32>, nilai: i32) {
    *sel.borrow_mut() += nilai;
}

fn main() {
    let sel = RefCell::new(10);
    tambah(&sel, 5);
    tambah(&sel, 2);
    println!("nilai = {}", sel.borrow());
}`,
      output: `nilai = 17`,
    },
    {
      kind: 'p',
      text: 'Perhatikan: `tambah` menerima `&RefCell<i32>`, bukan `&mut RefCell<i32>`. Inilah gunanya — struktur yang dipegang `Rc` (immutable) tetap bisa diubah.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'Rc<RefCell<T>>: pemilik bersama yang bisa diubah',
      code: `use std::cell::RefCell;
use std::rc::Rc;

fn main() {
    let data = Rc::new(RefCell::new(vec![1, 2, 3]));
    let a = Rc::clone(&data);
    let b = Rc::clone(&data);

    a.borrow_mut().push(4);
    b.borrow_mut().push(5);

    println!("{:?}", data.borrow());
}`,
      output: `[1, 2, 3, 4, 5]`,
    },
    {
      kind: 'callout',
      tone: 'warn',
      title: 'Kalau salah: dua borrow_mut sekaligus',
      text: 'Menahan hasil `borrow_mut()` saat meminta `borrow_mut()` lagi akan panic saat runtime dengan pesan `RefCell already borrowed`. Compiler tidak akan membantumu di sini. Biasanya ini tanda bahwa pinjaman pertama menahan terlalu lama: akhiri dengan blok `{ }` atau simpan hasilnya sesaat saja.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'Panik karena borrow bertumpuk',
      code: `use std::cell::RefCell;

fn main() {
    let sel = RefCell::new(1);
    let a = sel.borrow_mut();
    let b = sel.borrow_mut(); // panic: RefCell already borrowed
    println!("{a:?} {b:?}");
}`,
      output: `thread 'main' panicked at src/main.rs:6:13:
RefCell already borrowed`,
    },
    {
      kind: 'p',
      text: 'Cara aman: selesaikan pinjaman pertama lebih dulu. `try_borrow_mut()` mengembalikan `Result` sehingga kamu bisa menangani konflik tanpa panic.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'try_borrow_mut',
      code: `use std::cell::RefCell;

fn main() {
    let sel = RefCell::new(1);
    let a = sel.borrow_mut();
    match sel.try_borrow_mut() {
        Ok(_) => println!("berhasil meminjam"),
        Err(e) => println!("gagal: {e}"),
    }
    drop(a);
    println!("setelah drop: {}", sel.borrow());
}`,
      output: `gagal: RefCell already borrowed
setelah drop: 1`,
    },
    { kind: 'h', text: 'Cell: untuk nilai kecil yang Copy' },
    {
      kind: 'p',
      text: '`Cell<T>` lebih ringan dari `RefCell`: ia tidak meminjamkan referensi, hanya memindahkan nilai masuk dan keluar dengan `set`/`get`. Cocok untuk bendera dan penghitung.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use std::cell::Cell;

struct Penghitung {
    nilai: Cell<u32>,
}

impl Penghitung {
    fn tambah(&self) {
        self.nilai.set(self.nilai.get() + 1);
    }
}

fn main() {
    let p = Penghitung { nilai: Cell::new(0) };
    p.tambah();
    p.tambah();
    println!("{}", p.nilai.get());
}`,
      output: `2`,
    },
    { kind: 'h', text: 'Drop dan Deref: dua trait di balik smart pointer' },
    {
      kind: 'p',
      text: 'Smart pointer disebut "smart" karena dua trait ini. `Deref` membuat `*kotak` dan pemanggilan method otomatis menembus ke isinya; `Drop` menjalankan kode saat nilai dibuang. Urutan drop adalah kebalikan urutan deklarasi.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use std::ops::Deref;

struct Kotak<T>(T);

impl<T> Deref for Kotak<T> {
    type Target = T;
    fn deref(&self) -> &T {
        &self.0
    }
}

struct Penjaga(&'static str);

impl Drop for Penjaga {
    fn drop(&mut self) {
        println!("menutup {}", self.0);
    }
}

fn main() {
    let k = Kotak(String::from("halo"));
    println!("panjang = {}", k.len());

    let _pertama = Penjaga("pertama");
    let _kedua = Penjaga("kedua");
    println!("akhir main");
}`,
      output: `panjang = 4
akhir main
menutup kedua
menutup pertama`,
    },
    { kind: 'h', text: 'Weak: memutus siklus' },
    {
      kind: 'p',
      text: 'Dua nilai `Rc` yang saling menunjuk tidak pernah mencapai hitungan nol, jadi memorinya bocor. Solusinya `Weak<T>`: penunjuk yang tidak ikut memiliki. `Weak` tidak bisa dipakai langsung; ia harus dinaikkan dulu dengan `upgrade()` yang mengembalikan `Option<Rc<T>>`.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'Anak menunjuk induk dengan Weak',
      code: `use std::cell::RefCell;
use std::rc::{Rc, Weak};

struct Induk {
    anak: RefCell<Vec<Rc<Anak>>>,
}

struct Anak {
    nama: String,
    induk: RefCell<Weak<Induk>>,
}

fn main() {
    let induk = Rc::new(Induk { anak: RefCell::new(vec![]) });
    let anak = Rc::new(Anak {
        nama: String::from("andi"),
        induk: RefCell::new(Rc::downgrade(&induk)),
    });
    induk.anak.borrow_mut().push(Rc::clone(&anak));

    println!("anak = {}", induk.anak.borrow()[0].nama);
    println!("induk masih hidup? {}", anak.induk.borrow().upgrade().is_some());
}`,
      output: `anak = andi
induk masih hidup? true`,
    },
    {
      kind: 'callout',
      tone: 'info',
      title: 'Rc bukan Send',
      text: '`Rc<T>` memakai penghitung biasa, bukan atomik, jadi tidak boleh dikirim ke thread lain. Compiler akan menolak dengan `error[E0277]: Rc<String> cannot be sent between threads safely`. Untuk berbagi lintas thread, ganti menjadi `Arc<T>`; kodenya hampir identik, hanya lebih mahal karena penghitungnya atomik.',
    },
    {
      kind: 'exercise',
      title: 'Latihan 1 — Pohon biner dengan Box',
      prompt:
        'Buat `enum Pohon { Daun(i32), Cabang(Box<Pohon>, Box<Pohon>) }` dan fungsi `jumlah(&Pohon) -> i32` yang menjumlahkan semua daun. Uji dengan `Cabang(Box::new(Daun(1)), Box::new(Cabang(Box::new(Daun(2)), Box::new(Daun(3)))))`.',
      lang: 'rust',
      solution: `enum Pohon {
    Daun(i32),
    Cabang(Box<Pohon>, Box<Pohon>),
}

fn jumlah(p: &Pohon) -> i32 {
    match p {
        Pohon::Daun(n) => *n,
        Pohon::Cabang(kiri, kanan) => jumlah(kiri) + jumlah(kanan),
    }
}

fn main() {
    let p = Pohon::Cabang(
        Box::new(Pohon::Daun(1)),
        Box::new(Pohon::Cabang(Box::new(Pohon::Daun(2)), Box::new(Pohon::Daun(3)))),
    );
    println!("{}", jumlah(&p));
}`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 2 — Penghitung bersama',
      prompt:
        'Buat `Rc<RefCell<u32>>`, clone menjadi `a` dan `b`, naikkan lewat `a` dua kali dan lewat `b` sekali, lalu cetak nilai dan `Rc::strong_count`.',
      lang: 'rust',
      solution: `use std::cell::RefCell;
use std::rc::Rc;

fn main() {
    let hitung = Rc::new(RefCell::new(0));
    let a = Rc::clone(&hitung);
    let b = Rc::clone(&hitung);

    *a.borrow_mut() += 1;
    *a.borrow_mut() += 1;
    *b.borrow_mut() += 1;

    println!("nilai = {}", hitung.borrow());
    println!("pemilik = {}", Rc::strong_count(&hitung));
}`,
    },
  ],
  quiz: [
    {
      q: 'Kenapa enum rekursif butuh `Box`?',
      options: [
        'Karena `Box` membuat varian enum bisa diubah setelah dibuat',
        'Karena tanpa `Box` ukuran enum-nya tidak terhingga dan tidak bisa dihitung',
        'Karena enum tidak boleh menyebut namanya sendiri di mana pun',
        'Karena tanpa `Box` setiap varian harus punya ukuran yang sama',
      ],
      answer: 1,
      explain:
        'Setiap tipe harus punya ukuran tetap saat kompilasi. `Box` berukuran satu penunjuk, sehingga rantainya bisa berhenti.',
    },
    {
      q: 'Apa yang dilakukan `Rc::clone(&a)`?',
      options: [
        'Menyalin isi `a` ke alokasi heap yang baru',
        'Menambah hitungan pemilik untuk data yang sama',
        'Memindahkan `a` dan mengembalikan pemilik yang baru',
        'Membuat pinjaman sementara yang berakhir di akhir scope',
      ],
      answer: 1,
      explain:
        '`Rc::clone` hanya menaikkan hitungan; datanya tetap satu dan tidak disalin.',
    },
    {
      q: 'Apa yang terjadi bila `borrow_mut()` dipanggil saat pinjaman mutable lain masih aktif?',
      options: [
        'Compiler menolak kodenya dengan error E0499',
        'Program panic saat runtime karena nilainya masih dipinjam',
        'Pinjaman yang lama dibatalkan dan yang baru dipakai',
        'Thread menunggu sampai pinjaman yang lama selesai',
      ],
      answer: 1,
      explain:
        'Aturan `RefCell` dicek saat runtime. Melanggarnya berarti panic; `try_borrow_mut` mengembalikan `Result` bila ingin menanganinya.',
    },
    {
      q: 'Apa kelebihan `Cell<T>` dibanding `RefCell<T>`?',
      options: [
        'Bisa dibagi ke beberapa thread tanpa `Mutex`',
        'Tidak pernah panic karena nilainya disalin masuk dan keluar',
        'Memeriksa aturan pinjam saat kompilasi, bukan saat runtime',
        'Bisa memberi `&mut T` ke isinya walau sedang dipinjam',
      ],
      answer: 1,
      explain:
        '`Cell` bekerja dengan memindahkan nilai, jadi hanya untuk tipe `Copy` (dan `Default` untuk `take`). Lebih ringan karena tidak melacak pinjaman.',
    },
    {
      q: 'Kapan `Weak<T>` dipakai?',
      options: [
        'Untuk menghemat memori saat pemiliknya lebih dari sepuluh',
        'Untuk menunjuk data tanpa ikut memilikinya',
        'Untuk mengubah isi `Rc` tanpa memakai `RefCell`',
        'Untuk membagikan data `Rc` ke thread lain dengan aman',
      ],
      answer: 1,
      explain:
        '`Weak` tidak menaikkan hitungan pemilik, sehingga siklus tidak membuat memori bocor. Aksesnya lewat `upgrade()`.',
    },
    {
      q: 'Kenapa `Rc<T>` tidak bisa dikirim ke thread lain?',
      options: [
        'Karena data di dalam `Rc` selalu disimpan di stack thread asalnya',
        'Karena penghitung pemiliknya tidak atomik dan bisa salah hitung antar thread',
        'Karena `Rc` memakai `RefCell` di dalamnya untuk menyimpan data',
        'Karena `Rc` tidak bisa di-`clone` setelah thread baru dibuat',
      ],
      answer: 1,
      explain:
        'Dua thread yang menaikkan penghitung biasa bisa saling menimpa. Gunakan `Arc<T>` yang penghitungnya atomik.',
    },
  ],
}
