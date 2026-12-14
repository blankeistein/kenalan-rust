export type CodeLang =
  | 'rust'
  | 'bash'
  | 'toml'
  | 'text'
  | 'json'
  | 'html'
  | 'css'
  | 'javascript'
  | 'jsx'
  | 'php'
  | 'python'

export type TrackId = 'rust' | 'html' | 'css' | 'javascript' | 'python' | 'php' | 'react'

export type Block =
  | { kind: 'p'; text: string }
  | { kind: 'h'; text: string }
  | { kind: 'ul'; items: string[] }
  | { kind: 'ol'; items: string[] }
  | {
      kind: 'code'
      lang?: CodeLang
      title?: string
      code: string
      output?: string
    }
  | { kind: 'callout'; tone: 'info' | 'tip' | 'warn'; title: string; text: string }
  | { kind: 'table'; head: string[]; rows: string[][] }
  | {
      kind: 'exercise'
      title: string
      prompt: string
      lang?: CodeLang
      solution: string
    }

export type Question = {
  q: string
  options: string[]
  answer: number
  explain: string
}

export type Level = 'Pemula' | 'Menengah' | 'Mahir' | 'Veteran'

export const JENJANG: Level[] = ['Pemula', 'Menengah', 'Mahir', 'Veteran']

/** Satu sub-bab: blok materi yang dikelompokkan di bawah satu judul bernomor. */
export type Section = {
  /** Id unik di dalam bab, dipakai di alamat #/bab/<slug>/<id>. */
  id: string
  /** Nomor sub-bab seperti "4.2". */
  number: string
  title: string
  blocks: Block[]
}

export type Chapter = {
  number: number
  slug: string
  title: string
  subtitle: string
  summary: string
  minutes: number
  level: Level
  goals: string[]
  blocks: Block[]
  quiz: Question[]
  /** Jalur pemilik bab. Bab lama tanpa penanda dianggap milik jalur Rust. */
  track?: TrackId
}

/**
 * Bab yang sudah siap tampil: blok `h` di berkas materi diangkat menjadi sub-bab
 * bernomor, jadi tiap bab punya daftar isi, tautan langsung, dan progres sendiri.
 */
export type Bab = Omit<Chapter, 'blocks'> & {
  sections: Section[]
  jumlahSubBab: number
  jumlahKode: number
}

export type Tabel = { head: string[]; rows: string[][] }

export type Track = {
  id: TrackId
  nama: string
  tagline: string
  deskripsi: string
  /** Huruf/lambang di lencana jalur. */
  inisial: string
  /** Bahasa utama jalur, dipakai label contoh kode. */
  bahasa: string
  chapters: Bab[]
}
