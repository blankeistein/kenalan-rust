import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const akar = fileURLToPath(new URL('..', import.meta.url))
const cli = join(akar, 'bin', 'belajar-rust.mjs')

function jalankan(argumen, masukan) {
  return spawnSync(process.execPath, [cli, ...argumen], {
    encoding: 'utf8',
    input: masukan,
    cwd: akar,
    timeout: 120_000,
  })
}

function berkasRust(isi) {
  const dir = mkdtempSync(join(tmpdir(), 'belajar-rust-'))
  const jalur = join(dir, 'main.rs')
  writeFileSync(jalur, isi)
  return jalur
}

test('--help menampilkan pemakaian dan keluar 0', () => {
  const r = jalankan(['--help'])
  assert.equal(r.status, 0)
  assert.match(r.stdout, /PEMAKAIAN/)
  assert.match(r.stdout, /--json/)
})

test('--version mencetak versi dan keluar 0', () => {
  const r = jalankan(['-v'])
  assert.equal(r.status, 0)
  assert.equal(r.stdout.trim(), '1.0.0')
})

test('menjalankan berkas Rust yang benar', () => {
  const jalur = berkasRust('fn main() {\n    println!("Halo dari tes");\n}\n')
  const r = jalankan([jalur])
  assert.equal(r.status, 0)
  assert.equal(r.stdout, 'Halo dari tes\n')
  assert.equal(r.stderr, '')
})

test('membaca kode dari stdin', () => {
  const r = jalankan(['-'], 'fn main() { println!("{}", 2 + 3); }')
  assert.equal(r.status, 0)
  assert.equal(r.stdout, '5\n')
})

test('error kompilasi: keluar 1 dan pesan rustc di stderr', () => {
  const jalur = berkasRust('fn main() {\n    let x: i32 = "teks";\n}\n')
  const r = jalankan([jalur])
  assert.equal(r.status, 1)
  assert.equal(r.stdout, '')
  assert.match(r.stderr, /error\[E0308\]: mismatched types/)
  assert.match(r.stderr, /expected `i32`, found `&str`/)
})

test('pesan error menyingkat nama tipe seperti cargo', () => {
  const r = jalankan(
    ['-'],
    'fn main() {\n    let a = String::from("x");\n    let b = a;\n    println!("{a}{b}");\n}\n',
  )
  assert.equal(r.status, 1)
  assert.match(r.stderr, /error\[E0382\]: borrow of moved value: `a`/)
  assert.match(r.stderr, /has type `String`/)
})

test('memakai edition 2024', () => {
  // `if let` berantai hanya sah mulai edition 2024.
  const r = jalankan(
    ['-'],
    `fn main() {
    let nilai = Some(5);
    if let Some(n) = nilai && n > 3 {
        println!("{n}");
    }
}`,
  )
  assert.equal(r.stderr, '')
  assert.equal(r.stdout, '5\n')
})

test('program bisa tidur, memakai thread, dan membaca-tulis berkas', () => {
  const r = jalankan(
    ['-'],
    `use std::{fs, io::Write, thread, time::{Duration, Instant}};
fn main() -> std::io::Result<()> {
    let mulai = Instant::now();
    thread::spawn(|| thread::sleep(Duration::from_millis(50))).join().unwrap();
    println!("{}", mulai.elapsed() >= Duration::from_millis(50));

    fs::write("catatan.txt", "satu\\n")?;
    let mut f = fs::OpenOptions::new().append(true).open("catatan.txt")?;
    writeln!(f, "dua")?;
    println!("{:?}", fs::read_to_string("catatan.txt")?);

    println!("{}", fs::read_to_string("hilang.txt").unwrap_err());
    println!("{:?}", fs::create_dir("/tmp").unwrap_err().kind());
    Ok(())
}`,
  )
  assert.equal(r.stderr, '')
  assert.equal(
    r.stdout,
    'true\n"satu\\ndua\\n"\nNo such file or directory (os error 2)\nAlreadyExists\n',
  )
})

test('--json memberi keluaran mesin yang bisa di-parse', () => {
  const jalur = berkasRust('fn main() { println!("json"); }\n')
  const r = jalankan([jalur, '--json'])
  assert.equal(r.status, 0)
  const hasil = JSON.parse(r.stdout)
  assert.equal(hasil.kode, 0)
  assert.equal(hasil.stdout, 'json\n')
  assert.equal(hasil.stderr, '')
  assert.equal(typeof hasil.ms, 'number')
})

test('argumen salah: keluar 2 dengan pesan yang jelas', () => {
  const tanpaArgumen = jalankan([])
  assert.equal(tanpaArgumen.status, 2)
  assert.match(tanpaArgumen.stderr, /belum ada berkas Rust/)

  const opsiAsing = jalankan(['--salah'])
  assert.equal(opsiAsing.status, 2)
  assert.match(opsiAsing.stderr, /opsi tidak dikenal: --salah/)

  const hilang = jalankan(['/tmp/berkas-yang-tidak-ada.rs'])
  assert.equal(hilang.status, 2)
  assert.match(hilang.stderr, /berkas tidak ditemukan/)
})
