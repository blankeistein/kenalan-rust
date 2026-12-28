export type KemajuanMuat = {
  tahap: 'compiler' | 'sysroot'
  selesai: number
  total: number
  /** true kalau berkas dibaca dari cache browser, bukan diunduh. */
  dariCache?: boolean
}

export type HasilJalan = {
  stdout: string
  stderr: string
  kode: number
  ms: number
}

type PesanWorker =
  | ({ tipe: 'muat' } & KemajuanMuat)
  | { tipe: 'mulai' }
  | ({ tipe: 'selesai' } & HasilJalan)
  | { tipe: 'gagal'; pesan: string }

export class MesinRust {
  private worker: Worker | null = null
  private selesai: ((h: HasilJalan) => void) | null = null
  private gagal: ((p: Error) => void) | null = null
  private batas: number | undefined
  private mulaiBatas: (() => void) | null = null
  onKemajuan?: (k: KemajuanMuat) => void

  private buat(): Worker {
    if (this.worker) return this.worker
    const worker = new Worker(new URL('./miri.worker.ts', import.meta.url), { type: 'module' })
    worker.onmessage = (e: MessageEvent<PesanWorker>) => {
      const data = e.data
      if (data.tipe === 'muat') {
        this.onKemajuan?.({
          tahap: data.tahap,
          selesai: data.selesai,
          total: data.total,
          dariCache: data.dariCache,
        })
        return
      }
      if (data.tipe === 'mulai') {
        this.mulaiBatas?.()
        return
      }
      window.clearTimeout(this.batas)
      const selesai = this.selesai
      const gagal = this.gagal
      this.selesai = null
      this.gagal = null
      if (data.tipe === 'selesai') selesai?.({
        stdout: data.stdout,
        stderr: data.stderr,
        kode: data.kode,
        ms: data.ms,
      })
      else gagal?.(new Error(data.pesan))
    }
    worker.onerror = (e) => {
      window.clearTimeout(this.batas)
      this.worker = null
      this.gagal?.(new Error(e.message || 'Worker kompiler berhenti mendadak.'))
      this.selesai = null
      this.gagal = null
    }
    this.worker = worker
    return worker
  }

  jalankan(kode: string, batasMs = 30000): Promise<HasilJalan> {
    if (this.selesai) return Promise.reject(new Error('Kompiler masih sibuk.'))
    const worker = this.buat()
    return new Promise<HasilJalan>((resolve, reject) => {
      this.selesai = resolve
      this.gagal = reject
      this.mulaiBatas = () => {
        this.batas = window.setTimeout(() => {
          // Satu-satunya cara menghentikan loop tak berujung di WebAssembly:
          // matikan worker-nya, lalu buat ulang saat "Jalankan" berikutnya.
          this.worker?.terminate()
          this.worker = null
          this.selesai = null
          this.gagal = null
          reject(
            new Error(
              `Kode berjalan lebih dari ${Math.round(batasMs / 1000)} detik dan dihentikan. ` +
                'Periksa apakah ada loop yang tidak pernah selesai.',
            ),
          )
        }, batasMs)
      }
      worker.postMessage({ tipe: 'jalankan', kode })
    })
  }

  hancurkan() {
    this.worker?.terminate()
    this.worker = null
  }
}
