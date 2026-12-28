/// <reference lib="webworker" />
import { KeluarWasi, WasiMini } from './wasi'
import { ambilBerkas } from './cache-wasm'

/**
 * Menjalankan miri.wasm (rustc + interpreter MIR yang dikompilasi ke
 * WebAssembly) sepenuhnya di browser. Berkas sysroot diambil sekali lalu
 * dipakai ulang untuk setiap "Jalankan".
 */

const akar = new URL('wasm/', self.location.origin + import.meta.env.BASE_URL)
const enc = new TextEncoder()
const dec = new TextDecoder()

let modul: WebAssembly.Module | null = null
let sysroot: Map<string, Uint8Array> | null = null
let sedangMemuat: Promise<void> | null = null

function kirim(pesan: unknown) {
  ;(self as unknown as Worker).postMessage(pesan)
}

async function keBytes(isi: ArrayBuffer): Promise<Uint8Array<ArrayBuffer>> {
  const bytes = new Uint8Array(isi)
  // Sebagian server mengirim .gz apa adanya, sebagian lagi sudah mengurainya
  // lewat Content-Encoding: gzip. Deteksi dari magic number supaya dua-duanya jalan.
  if (bytes.length > 2 && bytes[0] === 0x1f && bytes[1] === 0x8b) {
    const aliran = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
    return new Uint8Array(await new Response(aliran).arrayBuffer())
  }
  return bytes
}

async function siapkan(): Promise<void> {
  if (modul && sysroot) return
  if (sedangMemuat) return sedangMemuat

  sedangMemuat = (async () => {
    kirim({ tipe: 'muat', tahap: 'compiler', selesai: 0, total: 1 })
    const berkasCompiler = await ambilBerkas(new URL('miri.wasm.gz', akar))
    const biner = await keBytes(berkasCompiler.isi)
    modul = await WebAssembly.compile(biner)
    kirim({
      tipe: 'muat',
      tahap: 'compiler',
      selesai: 1,
      total: 1,
      dariCache: berkasCompiler.dariCache,
    })

    const berkasDaftar = await ambilBerkas(new URL('sysroot.json', akar))
    const daftar = JSON.parse(new TextDecoder().decode(berkasDaftar.isi)) as string[]
    const hasil = new Map<string, Uint8Array>()
    let selesai = 0
    let antre = 0
    const pekerja = async () => {
      while (antre < daftar.length) {
        const nama = daftar[antre++]!
        const berkas = await ambilBerkas(new URL(`sysroot/${nama}`, akar))
        const isi = await keBytes(berkas.isi)
        hasil.set(`/sysroot/lib/rustlib/x86_64-unknown-linux-gnu/lib/${nama.replace(/\.gz$/, '')}`, isi)
        selesai++
        kirim({
          tipe: 'muat',
          tahap: 'sysroot',
          selesai,
          total: daftar.length,
          dariCache: berkas.dariCache,
        })
      }
    }
    await Promise.all([pekerja(), pekerja(), pekerja(), pekerja()])
    sysroot = hasil
  })()

  try {
    await sedangMemuat
  } finally {
    sedangMemuat = null
  }
}

const ARGS = [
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
]

async function jalankan(kode: string): Promise<void> {
  await siapkan()
  // Batas waktu baru dihitung dari sini, bukan sejak unduhan compiler dimulai.
  kirim({ tipe: 'mulai' })
  const berkas = new Map(sysroot)
  berkas.set('/work/main.rs', enc.encode(kode))

  let keluaran = ''
  let galat = ''
  const keluar = new TextDecoder()
  const masuk = new TextDecoder()
  const wasi = new WasiMini({
    args: ARGS,
    env: { MIRI_SYSROOT: '/sysroot', TMPDIR: '/tmp', RUST_BACKTRACE: '0' },
    berkas,
    onStdout: (b) => (keluaran += keluar.decode(b, { stream: true })),
    onStderr: (b) => (galat += masuk.decode(b, { stream: true })),
  })

  const mulai = performance.now()
  const instance = await WebAssembly.instantiate(modul!, wasi.impor())
  wasi.pakaiInstance(instance)
  let kodeKeluar = 0
  try {
    ;(instance.exports._start as () => void)()
    kodeKeluar = wasi.kodeKeluar
  } catch (e) {
    if (e instanceof KeluarWasi) kodeKeluar = e.kode
    else if (e instanceof WebAssembly.RuntimeError || e instanceof RangeError) {
      // RangeError: tumpukan mesin JavaScript habis sebelum tumpukan WebAssembly-nya.
      galat += `\nMiri berhenti: ${e.message}. Coba sederhanakan kode atau kurangi kedalaman rekursi.\n`
      kodeKeluar = 134
    } else throw e
  }
  keluaran += keluar.decode()
  galat += masuk.decode()

  kirim({
    tipe: 'selesai',
    stdout: keluaran,
    stderr: galat,
    kode: kodeKeluar,
    ms: Math.round(performance.now() - mulai),
  })
}

self.onmessage = (e: MessageEvent) => {
  const data = e.data as { tipe: string; kode?: string }
  if (data.tipe === 'jalankan' && typeof data.kode === 'string') {
    jalankan(data.kode).catch((err: unknown) => {
      kirim({
        tipe: 'gagal',
        pesan:
          err instanceof Error ? err.message : 'Kompiler gagal dimuat di browser ini.',
      })
    })
  }
}
