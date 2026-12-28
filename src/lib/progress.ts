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

/** Sub-bab yang sudah ditandai di satu bab, dengan id sub-bab sebagai kunci. */
export function subSelesaiBab(progress: Progress, slug: string): Record<string, boolean> {
  const hasil: Record<string, boolean> = {}
  for (const [kunci, nilai] of Object.entries(progress.sub)) {
    if (kunci.startsWith(`${slug}:`)) hasil[kunci.slice(slug.length + 1)] = nilai
  }
  return hasil
}

export type Tema = 'light' | 'dark'

const TEMA_KEY = 'belajar-rust:m3:tema'

export function muatTema(): Tema {
  const tersimpan = localStorage.getItem(TEMA_KEY)
  if (tersimpan === 'light' || tersimpan === 'dark') return tersimpan
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

/** Tema gelap Squish UI menyala lewat kelas `dark` di elemen <html>. */
export function terapkanTema(tema: Tema) {
  document.documentElement.classList.toggle('dark', tema === 'dark')
}

export function simpanTema(tema: Tema) {
  localStorage.setItem(TEMA_KEY, tema)
  terapkanTema(tema)
}
