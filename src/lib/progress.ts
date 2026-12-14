export type Progress = {
  selesai: Record<string, boolean>
  kuis: Record<string, number>
  /** Kunci berbentuk "slug-bab:sub-bab", misal "ownership:borrowing". */
  sub: Record<string, boolean>
}

const KEY = 'belajar-rust:m3:progress'

export function muatProgress(): Progress {
  try {
    const mentah = localStorage.getItem(KEY)
    if (!mentah) return { selesai: {}, kuis: {}, sub: {} }
    const data = JSON.parse(mentah) as Partial<Progress>
    return { selesai: data.selesai ?? {}, kuis: data.kuis ?? {}, sub: data.sub ?? {} }
  } catch {
    return { selesai: {}, kuis: {}, sub: {} }
  }
}

export function simpanProgress(p: Progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p))
  } catch {
    // penyimpanan penuh atau mode privat: abaikan, progres hanya hilang saat reload
  }
}

/** Kunci progres satu sub-bab. */
export function kunciSub(slug: string, id: string): string {
  return `${slug}:${id}`
}

export type Tema = 'light' | 'dark'

const TEMA_KEY = 'belajar-rust:m3:tema'

export function muatTema(): Tema {
  const tersimpan = localStorage.getItem(TEMA_KEY)
  if (tersimpan === 'light' || tersimpan === 'dark') return tersimpan
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function simpanTema(tema: Tema) {
  localStorage.setItem(TEMA_KEY, tema)
  document.documentElement.setAttribute('data-theme', tema)
}
