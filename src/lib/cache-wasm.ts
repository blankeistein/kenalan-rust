/**
 * Cache persisten untuk berkas kompiler (miri.wasm + sysroot, ±55 MB).
 * Tanpa ini setiap refresh halaman mengunduh ulang semuanya dan
 * mendekompresinya lagi.
 *
 * Disimpan apa adanya (masih .gz) di IndexedDB supaya kuota tidak membengkak;
 * dekompresi tetap terjadi saat dimuat, tapi jauh lebih cepat daripada
 * mengunduh 55 MB. IndexedDB dipakai karena tetap tersedia walau halaman
 * berjalan di origin yang tidak punya Cache Storage.
 */

/** Naikkan versi ini kalau miri.wasm atau isi sysroot berubah. */
const VERSI = 2
const NAMA_DB = 'kenalan-rust-wasm'
const NAMA_TABEL = `berkas-v${VERSI}`

export type BerkasCache = { isi: ArrayBuffer; dariCache: boolean }

let janjiDb: Promise<IDBDatabase | null> | null = null

function bukaDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null)
  if (janjiDb) return janjiDb
  janjiDb = new Promise((selesai) => {
    let permintaan: IDBOpenDBRequest
    try {
      permintaan = indexedDB.open(NAMA_DB, VERSI)
    } catch {
      selesai(null)
      return
    }
    permintaan.onupgradeneeded = () => {
      const db = permintaan.result
      // Compiler versi lama tidak terpakai lagi; buang supaya puluhan MB-nya kembali.
      for (const nama of Array.from(db.objectStoreNames)) {
        if (nama !== NAMA_TABEL) db.deleteObjectStore(nama)
      }
      if (!db.objectStoreNames.contains(NAMA_TABEL)) db.createObjectStore(NAMA_TABEL)
    }
    permintaan.onsuccess = () => selesai(permintaan.result)
    permintaan.onerror = () => selesai(null)
    permintaan.onblocked = () => selesai(null)
  })
  return janjiDb
}

function transaksi(db: IDBDatabase, mode: IDBTransactionMode) {
  return db.transaction(NAMA_TABEL, mode).objectStore(NAMA_TABEL)
}

async function bacaTersimpan(alamat: string): Promise<ArrayBuffer | null> {
  const db = await bukaDb()
  if (!db) return null
  return new Promise((selesai) => {
    try {
      const permintaan = transaksi(db, 'readonly').get(alamat)
      permintaan.onsuccess = () => selesai(permintaan.result instanceof ArrayBuffer ? permintaan.result : null)
      permintaan.onerror = () => selesai(null)
    } catch {
      selesai(null)
    }
  })
}

async function simpan(alamat: string, isi: ArrayBuffer): Promise<void> {
  const db = await bukaDb()
  if (!db) return
  await new Promise<void>((selesai) => {
    try {
      const permintaan = transaksi(db, 'readwrite').put(isi, alamat)
      permintaan.onsuccess = () => selesai()
      permintaan.onerror = () => selesai()
    } catch {
      selesai()
    }
  })
}

export async function ambilBerkas(url: URL | string): Promise<BerkasCache> {
  const alamat = typeof url === 'string' ? url : url.href

  const tersimpan = await bacaTersimpan(alamat)
  if (tersimpan) return { isi: tersimpan, dariCache: true }

  // Nama berkasnya sama di setiap versi compiler, jadi cache HTTP wajib bertanya
  // dulu ke server. Tanpa ini compiler baru bisa tercampur sysroot lama.
  const res = await fetch(alamat, { cache: 'no-cache' })
  if (!res.ok) throw new Error(`gagal mengunduh ${alamat} (HTTP ${res.status})`)
  const isi = await res.arrayBuffer()

  // Kuota penuh atau penyimpanan diblokir bukan alasan menggagalkan pemuatan.
  await simpan(alamat, isi)
  return { isi, dariCache: false }
}
