import type { Chapter } from './types'

export const ch13: Chapter = {
  number: 13,
  slug: 'proyek-cli',
  title: 'Proyek Akhir: CLI Pencatat Tugas',
  subtitle: 'Menggabungkan modul, struct, serde, clap, error handling, dan test menjadi aplikasi nyata.',
  summary: 'Aplikasi `tugas` dengan subperintah tambah/daftar/selesai/hapus, penyimpanan JSON, dan test.',
  minutes: 45,
  level: 'Veteran',
  goals: [
    'Memisahkan logika domain, penyimpanan, dan antarmuka CLI.',
    'Membangun CLI dengan `clap` derive.',
    'Menyimpan state ke JSON dengan `serde`.',
    'Menulis test untuk logika tanpa menyentuh sistem file.',
  ],
  blocks: [
    {
      kind: 'p',
      text: 'Bab ini membangun aplikasi yang benar-benar bisa dipakai: pencatat tugas di terminal. Strukturnya mengikuti pemisahan yang lazim di proyek Rust: domain (`tugas.rs`), penyimpanan (`penyimpanan.rs`), dan antarmuka (`main.rs`).',
    },
    {
      kind: 'code',
      lang: 'bash',
      title: 'Terminal',
      code: `cargo new tugas
cd tugas
cargo add clap --features derive
cargo add serde --features derive
cargo add serde_json`,
      output: `    Updating crates.io index
      Adding clap v4.5.23 to dependencies
             Features:
             + derive
      Adding serde v1.0.217 to dependencies
      Adding serde_json v1.0.134 to dependencies`,
    },
    {
      kind: 'code',
      lang: 'text',
      title: 'Struktur akhir',
      code: `tugas/
├── Cargo.toml
├── src/
│   ├── main.rs          # parsing argumen + alur program
│   ├── tugas.rs         # model & logika domain + unit test
│   └── penyimpanan.rs   # baca/tulis JSON
└── tests/
    └── alur.rs          # integration test lewat API publik`,
    },
    { kind: 'h', text: 'Model domain' },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/tugas.rs',
      code: `use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct Tugas {
    pub id: u32,
    pub deskripsi: String,
    pub selesai: bool,
}

#[derive(Debug, Default, Serialize, Deserialize)]
pub struct DaftarTugas {
    tugas: Vec<Tugas>,
    #[serde(default)]
    berikut_id: u32,
}

impl DaftarTugas {
    pub fn baru() -> Self {
        Self::default()
    }

    pub fn semua(&self) -> &[Tugas] {
        &self.tugas
    }

    pub fn tertunda(&self) -> impl Iterator<Item = &Tugas> {
        self.tugas.iter().filter(|t| !t.selesai)
    }

    pub fn tambah(&mut self, deskripsi: &str) -> u32 {
        self.berikut_id += 1;
        let id = self.berikut_id;
        self.tugas.push(Tugas {
            id,
            deskripsi: deskripsi.trim().to_string(),
            selesai: false,
        });
        id
    }

    pub fn tandai_selesai(&mut self, id: u32) -> Result<(), String> {
        match self.tugas.iter_mut().find(|t| t.id == id) {
            Some(t) => {
                t.selesai = true;
                Ok(())
            }
            None => Err(format!("tugas dengan id {id} tidak ditemukan")),
        }
    }

    pub fn hapus(&mut self, id: u32) -> Result<(), String> {
        let posisi = self
            .tugas
            .iter()
            .position(|t| t.id == id)
            .ok_or_else(|| format!("tugas dengan id {id} tidak ditemukan"))?;
        self.tugas.remove(posisi);
        Ok(())
    }

    pub fn jumlah_selesai(&self) -> usize {
        self.tugas.iter().filter(|t| t.selesai).count()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn id_naik_secara_berurutan() {
        let mut d = DaftarTugas::baru();
        assert_eq!(d.tambah("belajar rust"), 1);
        assert_eq!(d.tambah("menulis test"), 2);
        assert_eq!(d.semua().len(), 2);
    }

    #[test]
    fn menandai_selesai_mengubah_status() {
        let mut d = DaftarTugas::baru();
        let id = d.tambah("olahraga pagi");
        d.tandai_selesai(id).unwrap();

        assert_eq!(d.jumlah_selesai(), 1);
        assert_eq!(d.tertunda().count(), 0);
    }

    #[test]
    fn id_tidak_ada_menghasilkan_error() {
        let mut d = DaftarTugas::baru();
        let galat = d.tandai_selesai(99).unwrap_err();
        assert!(galat.contains("99"));
    }

    #[test]
    fn deskripsi_dipangkas() {
        let mut d = DaftarTugas::baru();
        d.tambah("  beres-beres  ");
        assert_eq!(d.semua()[0].deskripsi, "beres-beres");
    }
}`,
    },
    { kind: 'h', text: 'Lapisan penyimpanan' },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/penyimpanan.rs',
      code: `use std::fs;
use std::io;
use std::path::Path;

use crate::tugas::DaftarTugas;

pub fn muat(path: &Path) -> io::Result<DaftarTugas> {
    if !path.exists() {
        return Ok(DaftarTugas::baru());
    }

    let isi = fs::read_to_string(path)?;
    let daftar = serde_json::from_str(&isi).map_err(|e| {
        io::Error::new(io::ErrorKind::InvalidData, format!("berkas rusak: {e}"))
    })?;
    Ok(daftar)
}

pub fn simpan(path: &Path, daftar: &DaftarTugas) -> io::Result<()> {
    if let Some(induk) = path.parent() {
        if !induk.as_os_str().is_empty() {
            fs::create_dir_all(induk)?;
        }
    }

    let json = serde_json::to_string_pretty(daftar)
        .map_err(|e| io::Error::other(format!("gagal serialisasi: {e}")))?;
    fs::write(path, json)
}`,
    },
    {
      kind: 'callout',
      tone: 'info',
      title: 'io::Error::other',
      text: 'Sejak Rust 1.74, `io::Error::other` menggantikan pola `io::Error::new(io::ErrorKind::Other, ...)`. Keduanya valid; yang baru lebih ringkas.',
    },
    { kind: 'h', text: 'Antarmuka CLI' },
    {
      kind: 'code',
      lang: 'rust',
      title: 'src/main.rs',
      code: `mod penyimpanan;
mod tugas;

use std::path::PathBuf;
use std::process::ExitCode;

use clap::{Parser, Subcommand};

use tugas::DaftarTugas;

#[derive(Parser)]
#[command(name = "tugas", version, about = "Pencatat tugas sederhana")]
struct Cli {
    /// Berkas JSON tempat data disimpan
    #[arg(short, long, default_value = "tugas.json", global = true)]
    berkas: PathBuf,

    #[command(subcommand)]
    perintah: Perintah,
}

#[derive(Subcommand)]
enum Perintah {
    /// Menambah tugas baru
    Tambah {
        /// Deskripsi tugas (pakai tanda kutip bila berspasi)
        deskripsi: String,
    },
    /// Menampilkan daftar tugas
    Daftar {
        /// Ikut tampilkan tugas yang sudah selesai
        #[arg(short, long)]
        semua: bool,
    },
    /// Menandai tugas sebagai selesai
    Selesai { id: u32 },
    /// Menghapus tugas
    Hapus { id: u32 },
}

fn main() -> ExitCode {
    let cli = Cli::parse();

    match jalankan(cli) {
        Ok(()) => ExitCode::SUCCESS,
        Err(pesan) => {
            eprintln!("error: {pesan}");
            ExitCode::FAILURE
        }
    }
}

fn jalankan(cli: Cli) -> Result<(), String> {
    let mut daftar = penyimpanan::muat(&cli.berkas).map_err(|e| e.to_string())?;

    match cli.perintah {
        Perintah::Tambah { deskripsi } => {
            if deskripsi.trim().is_empty() {
                return Err(String::from("deskripsi tidak boleh kosong"));
            }
            let id = daftar.tambah(&deskripsi);
            println!("ditambahkan #{id}: {deskripsi}");
        }
        Perintah::Daftar { semua } => {
            cetak_daftar(&daftar, semua);
        }
        Perintah::Selesai { id } => {
            daftar.tandai_selesai(id)?;
            println!("tugas #{id} ditandai selesai");
        }
        Perintah::Hapus { id } => {
            daftar.hapus(id)?;
            println!("tugas #{id} dihapus");
        }
    }

    penyimpanan::simpan(&cli.berkas, &daftar).map_err(|e| e.to_string())
}

fn cetak_daftar(daftar: &DaftarTugas, tampilkan_semua: bool) {
    let item: Vec<_> = if tampilkan_semua {
        daftar.semua().iter().collect()
    } else {
        daftar.tertunda().collect()
    };

    if item.is_empty() {
        println!("tidak ada tugas");
        return;
    }

    for t in item {
        let tanda = if t.selesai { "x" } else { " " };
        println!("[{tanda}] #{:<3} {}", t.id, t.deskripsi);
    }

    println!(
        "\\n{} selesai dari {} tugas",
        daftar.jumlah_selesai(),
        daftar.semua().len()
    );
}`,
    },
    { kind: 'h', text: 'Integration test' },
    {
      kind: 'code',
      lang: 'rust',
      title: 'tests/alur.rs',
      code: `// Agar bisa diimpor, logika perlu berada di src/lib.rs.
// Pemula sering cukup menaruh test ini di dalam src/tugas.rs.

use tugas::tugas::DaftarTugas;

#[test]
fn alur_lengkap() {
    let mut d = DaftarTugas::baru();

    let id_beli = d.tambah("beli kopi");
    let id_baca = d.tambah("baca bab 13");

    d.tandai_selesai(id_beli).unwrap();
    assert_eq!(d.jumlah_selesai(), 1);
    assert_eq!(d.tertunda().count(), 1);

    d.hapus(id_baca).unwrap();
    assert_eq!(d.semua().len(), 1);
    assert!(d.semua()[0].selesai);
}`,
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'lib.rs + main.rs',
      text: 'Integration test hanya bisa mengimpor crate library. Bila ingin memakai `tests/`, pindahkan `mod tugas;` dan `mod penyimpanan;` ke `src/lib.rs`, lalu di `main.rs` cukup `use tugas::...`.',
    },
    { kind: 'h', text: 'Menjalankan aplikasi' },
    {
      kind: 'code',
      lang: 'bash',
      title: 'Terminal',
      code: `cargo run -- tambah "belajar ownership"
cargo run -- tambah "menulis test"
cargo run -- selesai 1
cargo run -- daftar
cargo run -- daftar --semua`,
      output: `ditambahkan #1: belajar ownership
ditambahkan #2: menulis test
tugas #1 ditandai selesai
[x] #2   menulis test

1 selesai dari 2 tugas
[x] #1   belajar ownership
[x] #2   menulis test

1 selesai dari 2 tugas`,
    },
    {
      kind: 'code',
      lang: 'bash',
      title: 'Terminal',
      code: `cargo run -- --help`,
      output: `Pencatat tugas sederhana

Usage: tugas [OPTIONS] <COMMAND>

Commands:
  tambah   Menambah tugas baru
  daftar   Menampilkan daftar tugas
  selesai  Menandai tugas sebagai selesai
  hapus    Menghapus tugas
  help     Print this message or the help of the given subcommand(s)

Options:
  -b, --berkas <BERKAS>  Berkas JSON tempat data disimpan [default: tugas.json]
  -h, --help             Print help
  -V, --version          Print version`,
    },
    {
      kind: 'code',
      lang: 'json',
      title: 'tugas.json',
      code: `{
  "tugas": [
    {
      "id": 1,
      "deskripsi": "belajar ownership",
      "selesai": true
    },
    {
      "id": 2,
      "deskripsi": "menulis test",
      "selesai": false
    }
  ],
  "berikut_id": 2
}`,
    },
    { kind: 'h', text: 'Langkah pengembangan berikutnya' },
    {
      kind: 'ul',
      items: [
        'Tambah perintah `ubah <id> <deskripsi>` dan `bersihkan` untuk membuang tugas selesai.',
        'Ganti output teks dengan tabel berwarna memakai `comfy-table` atau `owo-colors`.',
        'Simpan ke SQLite dengan `rusqlite` ketika data mulai besar.',
        'Tambahkan `--json` agar keluaran bisa dipakai skrip lain.',
        'Pecah ke workspace: crate `core` (domain), `cli`, dan `api` bila perlu HTTP.',
      ],
    },
    {
      kind: 'exercise',
      title: 'Latihan 1 — Perintah `ubah`',
      prompt:
        'Tambahkan method `pub fn ubah(&mut self, id: u32, deskripsi_baru: &str) -> Result<(), String>` pada `DaftarTugas`, subperintah clap `Ubah { id: u32, deskripsi: String }`, dan unit test yang memastikan deskripsi berubah serta id yang salah menghasilkan error.',
      lang: 'rust',
      solution: `// di impl DaftarTugas
pub fn ubah(&mut self, id: u32, deskripsi_baru: &str) -> Result<(), String> {
    let t = self
        .tugas
        .iter_mut()
        .find(|t| t.id == id)
        .ok_or_else(|| format!("tugas dengan id {id} tidak ditemukan"))?;
    t.deskripsi = deskripsi_baru.trim().to_string();
    Ok(())
}

// di enum Perintah
// Ubah { id: u32, deskripsi: String },

// di jalankan()
// Perintah::Ubah { id, deskripsi } => {
//     daftar.ubah(id, &deskripsi)?;
//     println!("tugas #{id} diperbarui");
// }

#[cfg(test)]
mod test_ubah {
    use super::*;

    #[test]
    fn ubah_deskripsi() {
        let mut d = DaftarTugas::baru();
        let id = d.tambah("lama");
        d.ubah(id, "  baru  ").unwrap();
        assert_eq!(d.semua()[0].deskripsi, "baru");
        assert!(d.ubah(99, "x").is_err());
    }
}`,
    },
    {
      kind: 'exercise',
      title: 'Latihan 2 — Hitung baris berkas',
      prompt:
        'Perluas proyek CLI-mu: baca berkas dari `std::env::args().nth(1)`, hitung jumlah baris dan karakter, lalu cetak ringkasannya. Tangani berkas yang tidak ditemukan tanpa panic.',
      lang: 'rust',
      solution: `use std::env;
use std::fs;

fn main() {
    let Some(jalur) = env::args().nth(1) else {
        eprintln!("pakai: hitung <berkas>");
        return;
    };

    match fs::read_to_string(&jalur) {
        Ok(isi) => {
            println!("berkas  : {jalur}");
            println!("baris   : {}", isi.lines().count());
            println!("karakter: {}", isi.chars().count());
        }
        Err(e) => eprintln!("gagal membaca {jalur}: {e}"),
    }
}`,
    },
  ],
  quiz: [
    {
      q: 'Kenapa logika domain dipisah dari `main.rs`?',
      options: [
        'Agar `clap` bisa membaca argumen dari beberapa berkas',
        'Agar bisa diuji tanpa terminal dan dipakai ulang oleh antarmuka lain',
        'Agar biner yang dihasilkan lebih kecil dan cepat dimuat',
        'Agar `main.rs` tidak perlu mengembalikan `Result`',
      ],
      answer: 1,
      explain:
        'Pemisahan memisahkan I/O dari aturan bisnis. `DaftarTugas` bisa diuji langsung, bahkan dipakai oleh API HTTP atau GUI nanti.',
    },
    {
      q: 'Apa fungsi `#[command(subcommand)]` pada clap derive?',
      options: [
        'Menjadikan field itu pilihan subperintah',
        'Menjalankan perintah lain di shell dari dalam program',
        'Membuat field itu boleh diisi lebih dari satu kali',
        'Menyembunyikan field itu dari keluaran `--help`',
      ],
      answer: 0,
      explain:
        'Atribut itu memberi tahu clap bahwa field berisi enum subperintah, sehingga `tugas tambah ...` bisa diurai.',
    },
    {
      q: 'Apa yang harus dikembalikan `main` agar exit code benar saat gagal?',
      options: [
        '`Result<(), E>` atau `ExitCode`',
        '`()`, lalu panggil `eprintln!` sebelum selesai',
        '`Option<()>`, dengan `None` sebagai tanda gagal',
        '`String` berisi pesan error untuk dibaca shell',
      ],
      answer: 0,
      explain:
        '`fn main() -> Result<(), E>` keluar dengan status 1 bila `Err`, dan `ExitCode::FAILURE` juga memberi status gagal.',
    },
    {
      q: 'Kenapa error ditulis ke `stderr` dan hasil normal ke `stdout`?',
      options: [
        'Agar hasilnya bisa dipipe tanpa tercampur pesan error',
        'Karena `stderr` disimpan otomatis ke berkas log sistem',
        'Karena `stdout` hanya bisa menerima teks tanpa warna',
        'Karena shell menandai program gagal kalau ada isi di `stderr`',
      ],
      answer: 0,
      explain:
        'Pemisahan aliran membuat `aplikasi > hasil.txt` tetap bersih, sementara error tetap terlihat di terminal.',
    },
    {
      q: 'Apa keuntungan memakai crate seperti `clap` untuk argumen CLI?',
      options: [
        'Parsing, validasi, dan pesan bantuan sudah disediakan dan teruji luas',
        'Argumennya diperiksa saat kompilasi, bukan saat program dijalankan',
        'Programnya langsung punya antarmuka grafis dan mode terminal',
        'Berkas konfigurasi dibaca dan digabung dengan argumen otomatis',
      ],
      answer: 0,
      explain:
        'Menulis parser argumen sendiri rawan bug di kasus tanda hubung, nilai kosong, dan pesan bantuan.',
    },
    {
      q: 'Bagaimana program CLI sebaiknya menandai kegagalan ke sistem?',
      options: [
        'Keluar dengan kode status selain nol',
        'Mencetak kata "error" ke stdout, lalu keluar dengan kode 0',
        'Berhenti dengan `panic!` supaya pengguna melihat jejak lengkapnya',
        'Menunggu pengguna menekan Enter sebelum menutup program',
      ],
      answer: 0,
      explain:
        'Kode keluar adalah kontrak dengan shell dan skrip; kode 0 berarti sukses, selain itu gagal.',
    },
  ],
}
