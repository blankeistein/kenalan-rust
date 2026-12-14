/**
 * Draf kode dari latihan bab, dititipkan ke tab editor yang baru dibuka.
 * localStorage dipakai karena isinya bisa panjang dan harus terbaca di tab lain.
 */
export type Draf = { kode: string; judul?: string }

const KUNCI = 'kenalan-rust:draf-editor'

export function simpanDraf(draf: Draf): void {
  try {
    localStorage.setItem(KUNCI, JSON.stringify(draf))
  } catch {
    // Penyimpanan penuh atau diblokir: tab editor tetap terbuka dengan contoh bawaan.
  }
}

/** Baca draf sekali pakai; draf dihapus supaya tidak muncul lagi di kunjungan berikutnya. */
export function ambilDraf(): Draf | null {
  try {
    const mentah = localStorage.getItem(KUNCI)
    if (!mentah) return null
    localStorage.removeItem(KUNCI)
    const data: unknown = JSON.parse(mentah)
    if (!data || typeof data !== 'object') return null
    const { kode, judul } = data as Record<string, unknown>
    if (typeof kode !== 'string' || kode.trim() === '') return null
    return { kode, judul: typeof judul === 'string' ? judul : undefined }
  } catch {
    return null
  }
}
