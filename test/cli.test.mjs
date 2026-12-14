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
