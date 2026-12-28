import type { Bab, Block, Chapter, Section, Track } from './types'
import { ch01 } from './ch01'
import { ch02 } from './ch02'
import { ch03 } from './ch03'
import { ch04 } from './ch04'
import { ch05 } from './ch05'
import { ch06 } from './ch06'
import { ch07 } from './ch07'
import { ch08 } from './ch08'
import { ch09 } from './ch09'
import { ch10 } from './ch10'
import { ch11 } from './ch11'
import { ch12 } from './ch12'
import { ch13 } from './ch13'
import { chDebugging } from './debugging'
import { chInputKeluaran } from './input-keluaran'
import { chTraitLanjut } from './trait-lanjut'
import { chWebHttp } from './web-http'
import { chClosures } from './closures'
import { chSmartPointer } from './smart-pointer'
import { chSerdeIo } from './serde-io'
import { chMacro } from './macro'
import { chUnsafeFfi } from './unsafe-ffi'
import { chTooling } from './tooling'
import { chPerforma } from './performa'
import { chPolaDesain } from './pola-desain'
import { chWasmEmbedded } from './wasm-embedded'
import { chPublikasi } from './publikasi'
import { chAngkaTeks } from './angka-teks'
import { chProyekPemula } from './proyek-pemula'
import { chTestingLanjut } from './testing-lanjut'
import { chRegexWaktu } from './regex-waktu'
import { chDatabaseSqlx } from './database-sqlx'
import { chLogTracing } from './log-tracing'
import { chApiAuth } from './api-auth'
import { chStrukturData } from './struktur-data'

/**
 * Urutan bab menentukan nomor bab yang tampil di aplikasi. Nomor sengaja diturunkan dari
 * posisi array, bukan ditulis di tiap berkas, supaya menyisipkan bab baru tidak membuat
 * penomoran lama jadi salah.
 */
const urutanBab: Chapter[] = [
  ch01,
  ch02,
  ch03,
  chInputKeluaran,
  chDebugging,
  chAngkaTeks,
  ch04,
  ch05,
  ch06,
  chProyekPemula,
  ch07,
  chClosures,
  ch08,
  chTraitLanjut,
  ch09,
  ch10,
  chTestingLanjut,
  chSmartPointer,
  ch11,
  chSerdeIo,
  ch12,
  chWebHttp,
  chDatabaseSqlx,
  chLogTracing,
  chApiAuth,
  chRegexWaktu,
  chMacro,
  chTooling,
  chPerforma,
  chPolaDesain,
  chStrukturData,
  chUnsafeFfi,
  chWasmEmbedded,
  chPublikasi,
  ch13,
]

/** Judul sub-bab dari teks heading: tanpa backtick, rapi di daftar isi. */
function judulSubBab(teks: string): string {
  return teks.replace(/`/g, '').replace(/\s+/g, ' ').trim()
}

function siput(teks: string): string {
  return (
    teks
      .toLowerCase()
      .replace(/`/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'bagian'
  )
}

/**
 * Mengangkat blok `h` menjadi sub-bab bernomor. Blok sebelum heading pertama
 * (biasanya paragraf pembuka) menjadi sub-bab "Pengantar".
 */
export function susunSeksi(bab: Chapter): Section[] {
  const hasil: { id: string; title: string; blocks: Block[] }[] = []
  let judul = 'Pengantar'
  let isi: Block[] = []

  const tutup = () => {
    if (isi.length === 0) return
    hasil.push({ id: siput(judul), title: judulSubBab(judul), blocks: isi })
  }

  for (const blok of bab.blocks) {
    if (blok.kind === 'h') {
      tutup()
      judul = blok.text
      isi = []
    } else {
      isi.push(blok)
    }
  }
  tutup()

  const dipakai = new Set<string>()
  return hasil.map((seksi, i) => {
    let id = seksi.id
    let urutan = 2
    while (dipakai.has(id)) id = `${seksi.id}-${urutan++}`
    dipakai.add(id)
    return {
      id,
      number: `${bab.number}.${i + 1}`,
      title: seksi.title,
      blocks: seksi.blocks,
    }
  })
}

/**
 * Mengganti `[[bab:slug]]` di teks materi dengan nomor bab yang sedang berlaku, supaya
 * rujukan antarbab tetap benar walau urutannya berubah.
 */
function isiRujukan<T>(nilai: T): T {
  if (typeof nilai === 'string') {
    return nilai.replace(/\[\[bab:([a-z0-9-]+)\]\]/g, (_, slug: string) => {
      const i = urutanBab.findIndex((b) => b.slug === slug)
      if (i < 0) throw new Error(`Rujukan ke bab yang tidak ada: ${slug}`)
      return String(i + 1)
    }) as T
  }
  if (Array.isArray(nilai)) return nilai.map(isiRujukan) as T
  if (nilai && typeof nilai === 'object') {
    return Object.fromEntries(Object.entries(nilai).map(([k, v]) => [k, isiRujukan(v)])) as T
  }
  return nilai
}

function siapkan(bab: Chapter): Bab {
  const sections = susunSeksi(bab)
  const { blocks, ...sisa } = bab
  return {
    ...sisa,
    sections,
    jumlahSubBab: sections.length,
    jumlahKode: sections.reduce(
      (total, seksi) => total + seksi.blocks.filter((b) => b.kind === 'code').length,
      0,
    ),
  }
}

const babRust: Bab[] = urutanBab.map((bab, i) => siapkan({ ...isiRujukan(bab), number: i + 1, track: 'rust' }))

export const jalur: Track[] = [
  {
    id: 'rust',
    nama: 'Rust',
    tagline: 'Bahasa sistem yang aman tanpa garbage collector',
    deskripsi:
      'Dari pemasangan rustup sampai menulis crate yang dipakai orang lain: input/output dan format teks, membaca error compiler, ownership, closure, trait lanjutan, smart pointer, serde, layanan HTTP dengan axum, macro, performa, pola desain, WebAssembly, dan tooling — dijelaskan dengan contoh yang bisa kamu jalankan.',
    inisial: 'R',
    bahasa: 'Rust',
    chapters: babRust,
  },
]

export const semuaBab: Bab[] = babRust

export function cariJalur(id: string): Track | undefined {
  return jalur.find((j) => j.id === id)
}

export function cariBab(slug: string): Bab | undefined {
  return semuaBab.find((b) => b.slug === slug)
}

export function cariSeksi(bab: Bab, id: string): Section | undefined {
  return bab.sections.find((s) => s.id === id)
}

export function babSebelumnya(slug: string): Bab | undefined {
  const i = babRust.findIndex((b) => b.slug === slug)
  return i > 0 ? babRust[i - 1] : undefined
}

export function babBerikutnya(slug: string): Bab | undefined {
  const i = babRust.findIndex((b) => b.slug === slug)
  return i >= 0 && i < babRust.length - 1 ? babRust[i + 1] : undefined
}

/** Bab pertama jalur yang belum ditandai selesai; kalau semua selesai, bab pertama. */
export function babBerikutnyaDiJalur(
  track: Track,
  selesai: Record<string, boolean>,
): Chapter | Bab {
  return track.chapters.find((b) => !selesai[b.slug]) ?? track.chapters[0]!
}

export function jumlahSelesai(track: Track, selesai: Record<string, boolean>): number {
  return track.chapters.filter((b) => selesai[b.slug]).length
}

export const jumlahBab = semuaBab.length

export const jumlahSubBab = semuaBab.reduce((total, b) => total + b.jumlahSubBab, 0)

export const jumlahKode = semuaBab.reduce((total, b) => total + b.jumlahKode, 0)

export const jumlahSoal = semuaBab.reduce((total, b) => total + b.quiz.length, 0)

export const jumlahMenit = semuaBab.reduce((total, b) => total + b.minutes, 0)

export const jumlahLatihan = semuaBab.reduce(
  (total, b) =>
    total +
    b.sections.reduce(
      (n, seksi) => n + seksi.blocks.filter((blok) => blok.kind === 'exercise').length,
      0,
    ),
  0,
)

export type { Bab, Block, Chapter, Level, Question, Section, Track, TrackId } from './types'
export { JENJANG } from './types'
