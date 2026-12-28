#!/usr/bin/env node
import { readFile, readdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gunzipSync } from 'node:zlib'
import { KeluarWasi, WasiMini } from '../src/lib/wasi.ts'

const akarPaket = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dirWasm = join(akarPaket, 'public', 'wasm')
const versi = '1.0.0'

const BANTUAN = `belajar-rust ${versi} — jalankan kode Rust dengan Miri (WebAssembly)

PEMAKAIAN
  belajar-rust <berkas.rs> [opsi]
  belajar-rust - [opsi]              baca kode dari stdin

OPSI
  --json                cetak hasil sebagai JSON (untuk skrip/CI)
  --timeout <ms>        hentikan program setelah N milidetik (default 30000)
  -h, --help            tampilkan bantuan ini
  -v, --version         tampilkan versi

KODE KELUAR
  0  program selesai tanpa error
  1  error kompilasi, panic, atau batas waktu
  2  kesalahan pemakaian (argumen/berkas tidak ada)

CONTOH
  belajar-rust halo.rs
  echo 'fn main() { println!("hai"); }' | belajar-rust -
  belajar-rust kuis.rs --json | jq .kode
`

class PemakaianError extends Error {}

function parsing(argv) {
  const opsi = { berkas: null, json: false, timeout: 30000 }
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '-h' || arg === '--help') return { ...opsi, bantuan: true }
    if (arg === '-v' || arg === '--version') return { ...opsi, versi: true }
    if (arg === '--json') opsi.json = true
    else if (arg === '--timeout') {
      const nilai = Number(argv[++i])
      if (!Number.isFinite(nilai) || nilai <= 0) {
        throw new PemakaianError('--timeout butuh angka milidetik, misalnya --timeout 5000')
      }
      opsi.timeout = nilai
    } else if (arg.startsWith('-') && arg !== '-') {
      throw new PemakaianError(`opsi tidak dikenal: ${arg}`)
    } else if (opsi.berkas === null) opsi.berkas = arg
    else throw new PemakaianError(`argumen berlebih: ${arg}`)
  }
  if (opsi.berkas === null) throw new PemakaianError('belum ada berkas Rust yang diberikan')
  return opsi
}

async function bacaKode(berkas) {
  if (berkas === '-') {
    const potongan = []
    for await (const c of process.stdin) potongan.push(c)
    return Buffer.concat(potongan).toString('utf8')
  }
  const jalur = resolve(berkas)
  if (!existsSync(jalur)) throw new PemakaianError(`berkas tidak ditemukan: ${berkas}`)
  return readFile(jalur, 'utf8')
}

async function muatMesin() {
  const berkas = new Map()
  const wasmGz = join(dirWasm, 'miri.wasm.gz')
  if (!existsSync(wasmGz)) {
    throw new Error(
      `aset kompiler tidak ada di ${dirWasm}. Unduh ulang paketnya (npm install belajar-rust-m3).`,
    )
  }
  const modul = await WebAssembly.compile(gunzipSync(await readFile(wasmGz)))
  const dirSysroot = join(dirWasm, 'sysroot')
  for (const nama of await readdir(dirSysroot)) {
    if (!nama.endsWith('.rlib.gz')) continue
    const isi = gunzipSync(await readFile(join(dirSysroot, nama)))
    berkas.set(`/sysroot/lib/rustlib/x86_64-unknown-linux-gnu/lib/${nama.slice(0, -3)}`, isi)
  }
  return { modul, berkas }
}

async function jalankan(kode, opsi) {
  const { modul, berkas } = await muatMesin()
  berkas.set('/work/main.rs', Buffer.from(kode, 'utf8'))

  let keluaran = ''
  let galat = ''
  const dekoderKeluar = new TextDecoder()
  const dekoderGalat = new TextDecoder()
  const wasi = new WasiMini({
    args: [
      'miri',
      '/work/main.rs',
      '--sysroot',
      '/sysroot',
      '--target',
      'x86_64-unknown-linux-gnu',
      '--edition',
      '2024',
      '--color=never',
      '-Zmiri-disable-isolation',
      '-Zmiri-ignore-leaks',
    ],
    env: { MIRI_SYSROOT: '/sysroot', TMPDIR: '/tmp' },
    berkas,
    onStdout: (b) => {
      keluaran += dekoderKeluar.decode(b, { stream: true })
      if (!opsi.json) process.stdout.write(b)
    },
    onStderr: (b) => {
      galat += dekoderGalat.decode(b, { stream: true })
      if (!opsi.json) process.stderr.write(b)
    },
  })

  const mulai = performance.now()
  const instance = await WebAssembly.instantiate(modul, wasi.impor())
  wasi.pakaiInstance(instance)

  let kodeKeluar = 0
  try {
    instance.exports._start()
  } catch (e) {
    if (e instanceof KeluarWasi) kodeKeluar = e.kode
    else if (e instanceof WebAssembly.RuntimeError || e instanceof RangeError) {
      galat += `\nMiri berhenti: ${e.message}\n`
      kodeKeluar = 134
    } else throw e
  }
  keluaran += dekoderKeluar.decode()
  galat += dekoderGalat.decode()
  return { stdout: keluaran, stderr: galat, kode: kodeKeluar, ms: Math.round(performance.now() - mulai) }
}

async function utama() {
  let opsi
  try {
    opsi = parsing(process.argv.slice(2))
  } catch (e) {
    if (e instanceof PemakaianError) {
      process.stderr.write(`belajar-rust: ${e.message}\n\n${BANTUAN}`)
      return 2
    }
    throw e
  }
  if (opsi.bantuan) {
    process.stdout.write(BANTUAN)
    return 0
  }
  if (opsi.versi) {
    process.stdout.write(`${versi}\n`)
    return 0
  }

  let kode
  try {
    kode = await bacaKode(opsi.berkas)
  } catch (e) {
    if (e instanceof PemakaianError) {
      process.stderr.write(`belajar-rust: ${e.message}\n`)
      return 2
    }
    throw e
  }

  const hasil = await Promise.race([
    jalankan(kode, opsi),
    new Promise((_, tolak) =>
      setTimeout(
        () =>
          tolak(
            new PemakaianError(
              `program melewati batas ${opsi.timeout} ms dan dihentikan. Periksa loop yang tidak pernah selesai.`,
            ),
          ),
        opsi.timeout,
      ).unref?.(),
    ),
  ])

  if (opsi.json) {
    process.stdout.write(JSON.stringify(hasil, null, 2) + '\n')
  }
  return hasil.kode === 0 ? 0 : 1
}

utama().then(
  (kode) => process.exit(kode),
  (e) => {
    if (e instanceof PemakaianError) {
      process.stderr.write(`belajar-rust: ${e.message}\n`)
      process.exit(e.message.includes('batas') ? 1 : 2)
    }
    process.stderr.write(`belajar-rust: ${e instanceof Error ? e.message : String(e)}\n`)
    process.exit(1)
  },
)
