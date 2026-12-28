import type { Chapter } from './types'

export const ch11: Chapter = {
  number: 11,
  slug: 'konkurensi',
  title: 'Konkurensi: Thread, Channel, dan Mutex',
  subtitle: 'Menjalankan banyak pekerjaan sekaligus tanpa data race.',
  summary: 'thread::spawn, move closure, channel mpsc, Arc<Mutex<T>>, atomics, dan rayon.',
  minutes: 30,
  level: 'Mahir',
  goals: [
    'Menjalankan thread dan menunggu hasilnya dengan `join`.',
    'Mengirim data antar thread lewat channel `mpsc`.',
    'Berbagi state secara aman dengan `Arc<Mutex<T>>`.',
    'Menjelaskan arti `Send` dan `Sync` serta memilih alat konkurensi yang tepat.',
  ],
  blocks: [
    {
      kind: 'p',
      text: 'Rust tidak mencegah kamu menulis kode paralel — Rust mencegah kamu menulis data race di kode aman. Compiler memeriksa bahwa data yang dikirim ke thread lain aman untuk dipindahkan (`Send`) atau dibagi (`Sync`).',
    },
    { kind: 'h', text: 'Thread dasar' },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use std::thread;
use std::time::Duration;

fn main() {
    let pegangan = thread::spawn(|| {
        for i in 1..=3 {
            println!("thread anak: {i}");
            thread::sleep(Duration::from_millis(50));
        }
    });

    for i in 1..=2 {
        println!("thread utama: {i}");
        thread::sleep(Duration::from_millis(80));
    }

    pegangan.join().expect("thread anak panik");
    println!("selesai");
}`,
      output: `thread utama: 1
thread anak: 1
thread anak: 2
thread utama: 2
thread anak: 3
selesai`,
    },
    {
      kind: 'p',
      text: 'Closure perlu `move` untuk mengambil kepemilikan data. Tanpa `move`, compiler menolak karena thread bisa hidup lebih lama daripada variabel yang dipinjam.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use std::thread;

fn main() {
    let pesan = String::from("halo dari thread");

    let pegangan = thread::spawn(move || {
        println!("{pesan}");
    });

    pengganti(pesan); // error bila baris ini ada tanpa clone/move di atas
    pegangan.join().unwrap();
}

fn pengganti(_: String) {}`,
    },
    {
      kind: 'callout',
      tone: 'warn',
      title: 'Contoh di atas sengaja gagal',
      text: 'Karena `pesan` dipindah ke closure, memakainya lagi di `main` menghasilkan E0382. Solusinya: `clone()` sebelum dipindah, atau kembalikan nilainya lewat `join()`.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs (mengembalikan nilai dari thread)',
      code: `use std::thread;

fn main() {
    let angka = vec![1, 2, 3, 4, 5];

    let pegangan = thread::spawn(move || angka.iter().sum::<i32>());
    let jumlah = pegangan.join().unwrap();

    println!("jumlah = {jumlah}");
}`,
      output: `jumlah = 15`,
    },
    { kind: 'h', text: 'Channel: mengirim pesan' },
    {
      kind: 'p',
      text: 'Cara paling aman berbagi data antar thread adalah **jangan berbagi**: kirim pesan lewat channel. `mpsc` berarti *multi-producer, single-consumer*.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use std::sync::mpsc;
use std::thread;

fn main() {
    let (pengirim, penerima) = mpsc::channel();

    // dua produsen, masing-masing mengirim dua pesan
    for id in 1..=2 {
        let tx = pengirim.clone();
        thread::spawn(move || {
            for i in 1..=2 {
                tx.send(format!("pekerja-{id}: pesan {i}")).unwrap();
            }
        });
    }

    // pengirim asli harus dibuang, kalau tidak loop tidak pernah selesai
    drop(pengirim);

    let mut semua: Vec<String> = penerima.into_iter().collect();
    semua.sort(); // urutan kedatangan antar produsen tidak dijamin

    for pesan in &semua {
        println!("diterima -> {pesan}");
    }
    println!("channel ditutup");
}`,
      output: `diterima -> pekerja-1: pesan 1
diterima -> pekerja-1: pesan 2
diterima -> pekerja-2: pesan 1
diterima -> pekerja-2: pesan 2
channel ditutup`,
    },
    {
      kind: 'p',
      text: 'Iterasi `penerima.into_iter()` berhenti ketika **semua** pengirim di-drop. Di contoh tadi, `pengirim` asli dibuang dengan `drop()`, sedangkan dua klonnya dipindah ke thread — channel baru tertutup setelah keduanya selesai. Tanpa `drop(pengirim)`, loop akan menunggu selamanya.',
    },
    { kind: 'h', text: 'Berbagi state: Arc dan Mutex' },
    {
      kind: 'p',
      text: '`Mutex<T>` memberi akses eksklusif lewat `lock()`. `Arc<T>` (atomic reference counted) memungkinkan banyak pemilik pada satu nilai yang sama di antara thread. Kombinasinya adalah pola standar untuk state bersama.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let penghitung = Arc::new(Mutex::new(0));
    let mut pegangan = vec![];

    for _ in 0..8 {
        let c = Arc::clone(&penghitung);
        pegangan.push(thread::spawn(move || {
            for _ in 0..1000 {
                let mut nilai = c.lock().unwrap();
                *nilai += 1;
            }
        }));
    }

    for p in pegangan {
        p.join().unwrap();
    }

    println!("hasil akhir = {}", *penghitung.lock().unwrap());
}`,
      output: `hasil akhir = 8000`,
    },
    {
      kind: 'ul',
      items: [
        '`Arc::clone(&x)` hanya menambah hitungan, bukan menyalin data.',
        '`lock()` mengembalikan `MutexGuard`; kunci dilepas otomatis saat guard keluar scope.',
        'Menyimpan guard terlalu lama memperlambat thread lain — bungkus blok kritis sekecil mungkin.',
        '`RwLock` cocok bila pembacaan jauh lebih sering daripada penulisan.',
      ],
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use std::sync::RwLock;

fn main() {
    let data = RwLock::new(vec![1, 2, 3]);

    {
        let baca = data.read().unwrap();
        println!("pembaca 1: {baca:?}");
        println!("pembaca 2: {baca:?}");
    }

    {
        let mut tulis = data.write().unwrap();
        tulis.push(4);
        println!("penulis: {tulis:?}");
    }
}`,
      output: `pembaca 1: [1, 2, 3]
pembaca 2: [1, 2, 3]
penulis: [1, 2, 3, 4]`,
    },
    {
      kind: 'p',
      text: 'Untuk penghitung sederhana, atomik lebih ringan daripada mutex karena tidak mengunci thread.',
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::Arc;
use std::thread;

fn main() {
    let hitungan = Arc::new(AtomicUsize::new(0));
    let mut pegangan = vec![];

    for _ in 0..4 {
        let h = Arc::clone(&hitungan);
        pegangan.push(thread::spawn(move || {
            for _ in 0..500 {
                h.fetch_add(1, Ordering::Relaxed);
            }
        }));
    }

    for p in pegangan {
        p.join().unwrap();
    }

    println!("total = {}", hitungan.load(Ordering::SeqCst));
}`,
      output: `total = 2000`,
    },
    {
      kind: 'table',
      head: ['Kebutuhan', 'Alat'],
      rows: [
        ['Mengirim data satu arah', '`mpsc::channel`'],
        ['State bersama sederhana', '`Arc<Mutex<T>>`'],
        ['Banyak pembaca, jarang penulis', '`Arc<RwLock<T>>`'],
        ['Penghitung / flag', '`AtomicUsize`, `AtomicBool`'],
        ['Paralel atas koleksi', '`rayon` (crate eksternal)'],
      ],
    },
    {
      kind: 'p',
      text: '`Send` menandai tipe yang boleh dipindah ke thread lain; `Sync` menandai tipe yang boleh dipinjam dari banyak thread. `Rc<T>` dan `RefCell<T>` tidak Send/Sync — itulah sebabnya `Arc` dan `Mutex` dipakai di kode konkuren.',
    },
    {
      kind: 'code',
      lang: 'toml',
      title: 'Cargo.toml',
      code: `[dependencies]
rayon = "1.10"`,
    },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `use rayon::prelude::*;

fn main() {
    let angka: Vec<u64> = (1..=1_000_000).collect();

    let jumlah: u64 = angka.par_iter().map(|n| n * 2).sum();

    println!("jumlah = {jumlah}");
}`,
      output: `jumlah = 1000001000000`,
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Mulai dari yang sederhana',
      text: 'Jangan langsung mengunci semuanya. Sering kali membagi pekerjaan menjadi potongan independen dan menggabungkan hasil lewat `join()` jauh lebih cepat dan lebih mudah dibuktikan benar daripada satu mutex global.',
    },
    {
      kind: 'exercise',
      title: 'Latihan 1 — Penghitung kata paralel',
      prompt:
        'Bagi `Vec<String>` berisi 4 baris teks. Setiap baris diproses thread terpisah yang mengembalikan jumlah kata. Gabungkan hasilnya dan cetak total kata. Gunakan `thread::spawn` + `join`, bukan mutex.',
      lang: 'rust',
      solution: `use std::thread;

fn main() {
    let baris = vec![
        String::from("rust itu aman"),
        String::from("dan juga cepat"),
        String::from("tanpa garbage collector"),
        String::from("belajar terus"),
    ];

    let pegangan: Vec<_> = baris
        .into_iter()
        .map(|b| thread::spawn(move || b.split_whitespace().count()))
        .collect();

    let total: usize = pegangan.into_iter().map(|p| p.join().unwrap()).sum();
    println!("total kata = {total}");
}`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 2 — Empat thread, satu penghitung',
      prompt:
        'Jalankan empat thread yang masing-masing menambah penghitung bersama 10.000 kali memakai `Arc<Mutex<u32>>`, lalu cetak hasil akhirnya.',
      lang: 'rust',
      solution: `use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let penghitung = Arc::new(Mutex::new(0u32));
    let mut pegangan = Vec::new();

    for _ in 0..4 {
        let c = Arc::clone(&penghitung);
        pegangan.push(thread::spawn(move || {
            for _ in 0..10_000 {
                let mut nilai = c.lock().unwrap();
                *nilai += 1;
            }
        }));
    }

    for t in pegangan {
        t.join().unwrap();
    }

    println!("total = {}", *penghitung.lock().unwrap());
}`,
    },
  ],
  quiz: [
    {
      q: 'Kenapa closure yang dikirim ke `thread::spawn` biasanya memakai `move`?',
      options: [
        'Agar thread baru mendapat prioritas penjadwalan yang lebih tinggi',
        'Agar closure memiliki datanya, bukan meminjam variabel lokal',
        'Agar variabel yang ditangkap otomatis dibungkus `Arc`',
        'Agar closure bisa dipanggil lebih dari satu kali oleh thread',
      ],
      answer: 1,
      explain:
        'Thread bisa hidup lebih lama dari scope pemanggil. `move` memindahkan kepemilikan data ke closure sehingga tidak ada reference yang menggantung.',
    },
    {
      q: 'Apa fungsi `Arc<T>` dalam pola `Arc<Mutex<T>>`?',
      options: [
        'Mengunci data supaya hanya satu thread yang bisa membacanya',
        'Membagi kepemilikan data ke beberapa thread dengan penghitung atomik',
        'Menyalin data ke setiap thread supaya tidak perlu dikunci',
        'Membuka kunci otomatis kalau thread yang memegangnya panic',
      ],
      answer: 1,
      explain:
        '`Arc` memungkinkan banyak pemilik. `Mutex` di dalamnya memastikan hanya satu thread yang mengakses data pada satu waktu.',
    },
    {
      q: 'Kapan loop `for pesan in penerima` berhenti?',
      options: [
        'Saat pesan kosong diterima dari salah satu pengirim',
        'Saat semua `Sender`, termasuk hasil `clone`, sudah di-drop',
        'Saat tidak ada pesan baru selama batas waktu bawaan',
        'Saat pengirim pertama selesai mengirim semua pesannya',
      ],
      answer: 1,
      explain:
        'Iterasi atas `Receiver` berakhir ketika pengirim terakhir dibuang dan antrean kosong.',
    },
    {
      q: 'Mengapa `Rc<T>` tidak bisa dikirim ke thread lain?',
      options: [
        'Karena ukurannya tidak diketahui saat kompilasi',
        'Karena penghitung referensinya bisa rusak bila diakses bersamaan',
        'Karena isinya selalu mutable dan bisa diubah siapa saja',
        'Karena `Rc` dibuang begitu thread asalnya selesai',
      ],
      answer: 1,
      explain:
        '`Rc` tidak mengimplementasikan `Send`/`Sync` karena pembaruan hitungannya tidak aman antar thread. Gunakan `Arc` untuk kepemilikan bersama.',
    },
    {
      q: 'Apa keuntungan channel (`mpsc`) dibanding `Arc<Mutex<T>>`?',
      options: [
        'Pesan berpindah kepemilikan, jadi tidak ada data yang dibagi',
        'Channel tidak pernah memblokir, sedangkan `Mutex` selalu memblokir',
        'Channel menyimpan salinan pesan sehingga data tidak pernah hilang',
        'Channel bisa dibaca banyak penerima sekaligus tanpa `clone`',
      ],
      answer: 0,
      explain:
        'Pesan memindahkan kepemilikan data antar thread, sehingga tidak ada kunci bersama yang bisa deadlock.',
    },
    {
      q: 'Apa yang dijamin `Send` dan `Sync`?',
      options: [
        '`Send` aman dipindah antar thread; `Sync` aman dipinjam bersama',
        '`Send` untuk data di heap; `Sync` untuk data di stack',
        '`Send` berarti tipe bisa disalin; `Sync` berarti tipe bisa diubah',
        '`Send` berlaku antar proses; `Sync` berlaku antar thread',
      ],
      answer: 0,
      explain:
        'Compiler memakai dua auto-trait itu untuk menolak pemakaian lintas thread yang tidak aman.',
    },
  ],
}
