/**
 * Implementasi minimal WASI preview1 di atas sistem berkas maya (in-memory).
 * Dipakai untuk menjalankan miri.wasm di browser: cukup untuk rustc/miri
 * (baca berkas sumber, baca rlib sysroot, tulis ke stdout/stderr).
 */

export const E = {
  SUKSES: 0,
  AKSES: 2,
  BADF: 8,
  ADA: 20,
  INVAL: 28,
  IO: 29,
  ISDIR: 31,
  NOENT: 44,
  NOSYS: 52,
  NOTDIR: 54,
  NOTEMPTY: 56,
  NOTSUP: 58,
  PERM: 63,
} as const

const TIPE_BERKAS = 4
const TIPE_DIR = 3
const TIPE_CHAR = 2

type Fd =
  | { jenis: 'stdio'; baca: Uint8Array; posisi: number; tulis: (b: Uint8Array) => void }
  | { jenis: 'dir'; jalur: string }
  | { jenis: 'berkas'; jalur: string; data: Uint8Array; posisi: number }

export type OpsiWasi = {
  args: string[]
  env: Record<string, string>
  berkas: Map<string, Uint8Array>
  stdin?: string
  onStdout?: (b: Uint8Array) => void
  onStderr?: (b: Uint8Array) => void
}

const enc = new TextEncoder()

export function normalisasi(jalur: string): string {
  const bagian: string[] = []
  for (const b of jalur.split('/')) {
    if (b === '' || b === '.') continue
    if (b === '..') bagian.pop()
    else bagian.push(b)
  }
  return '/' + bagian.join('/')
}

export class WasiMini {
  private instance: WebAssembly.Instance | null = null
  private berkas: Map<string, Uint8Array>
  private dir: Set<string>
  private fds: Fd[] = []
  private args: Uint8Array
  private env: Uint8Array
  private stdin: Uint8Array
  private onStdout?: (b: Uint8Array) => void
  private onStderr?: (b: Uint8Array) => void
  kodeKeluar = 0
  dihentikan = false

  constructor(opsi: OpsiWasi) {
    this.berkas = new Map()
    this.dir = new Set(['/'])
    for (const [jalur, isi] of opsi.berkas) {
      const n = normalisasi(jalur)
      this.berkas.set(n, isi)
      this.tambahInduk(n)
    }
    this.stdin = enc.encode(opsi.stdin ?? '')
    this.onStdout = opsi.onStdout
    this.onStderr = opsi.onStderr
    this.args = enc.encode(opsi.args.join('\0') + '\0')
    this.env = enc.encode(
      Object.entries(opsi.env)
        .map(([k, v]) => `${k}=${v}`)
        .join('\0') + '\0',
    )
    this.fds[0] = {
      jenis: 'stdio',
      baca: this.stdin,
      posisi: 0,
      tulis: () => {},
    }
    this.fds[1] = {
      jenis: 'stdio',
      baca: new Uint8Array(),
      posisi: 0,
      tulis: (b) => this.onStdout?.(b),
    }
    this.fds[2] = {
      jenis: 'stdio',
      baca: new Uint8Array(),
      posisi: 0,
      tulis: (b) => this.onStderr?.(b),
    }
    // fd 3 = preopen direktori akar, semua jalur absolut dilayani dari sini
    this.fds[3] = { jenis: 'dir', jalur: '/' }
    for (const d of ['/tmp', '/work']) this.tambahDir(d)
    this.berkas.set('/dev/null', new Uint8Array())
    this.tambahInduk('/dev/null')
  }

  private tambahInduk(jalur: string) {
    const bagian = jalur.split('/').filter(Boolean)
    let cur = ''
    for (let i = 0; i < bagian.length - 1; i++) {
      cur += '/' + bagian[i]
      this.dir.add(cur)
    }
  }

  private tambahDir(jalur: string) {
    const n = normalisasi(jalur)
    this.dir.add(n)
    this.tambahInduk(n + '/x')
  }

  pakaiInstance(instance: WebAssembly.Instance) {
    this.instance = instance
  }

  private get mem(): DataView {
    const mem = (this.instance?.exports as { memory: WebAssembly.Memory }).memory
    return new DataView(mem.buffer)
  }

  private get u8(): Uint8Array {
    const mem = (this.instance?.exports as { memory: WebAssembly.Memory }).memory
    return new Uint8Array(mem.buffer)
  }

  private bacaString(ptr: number, len: number): string {
    return new TextDecoder().decode(this.u8.subarray(ptr, ptr + len))
  }

  private tulisBytes(ptr: number, data: Uint8Array) {
    this.u8.set(data, ptr)
  }

  private tulisU32(ptr: number, v: number) {
    this.mem.setUint32(ptr, v, true)
  }

  private tulisU64(ptr: number, v: number | bigint) {
    this.mem.setBigUint64(ptr, BigInt(v), true)
  }

  private resolusi(dirfd: number, jalur: string): string | null {
    const fd = this.fds[dirfd]
    if (jalur.startsWith('/')) return normalisasi(jalur)
    if (!fd || fd.jenis !== 'dir') return null
    return normalisasi(fd.jalur + '/' + jalur)
  }

  private tipeJalur(jalur: string): number | null {
    if (this.berkas.has(jalur)) return jalur === '/dev/null' ? TIPE_CHAR : TIPE_BERKAS
    if (this.dir.has(jalur)) return TIPE_DIR
    return null
  }

  private tulisFilestat(ptr: number, jalur: string, tipe: number) {
    const ukuran = this.berkas.get(jalur)?.length ?? 0
    const sekarang = BigInt(Date.now()) * 1_000_000n
    this.tulisU64(ptr, 1)
    this.tulisU64(ptr + 8, 1)
    this.mem.setUint8(ptr + 16, tipe)
    this.tulisU64(ptr + 24, 1)
    this.tulisU64(ptr + 32, ukuran)
    this.tulisU64(ptr + 40, sekarang)
    this.tulisU64(ptr + 48, sekarang)
    this.tulisU64(ptr + 56, sekarang)
  }

  private bukaBaru(fd: Fd): number {
    for (let i = 4; i < this.fds.length; i++) {
      if (!this.fds[i]) {
        this.fds[i] = fd
        return i
      }
    }
    this.fds.push(fd)
    return this.fds.length - 1
  }

  impor() {
    const w = this
    return {
      wasi_snapshot_preview1: {
        random_get(ptr: number, len: number) {
          const buf = new Uint8Array(w.u8.buffer, ptr, len)
          crypto.getRandomValues(buf)
          return E.SUKSES
        },
        args_sizes_get(argc: number, ukuran: number) {
          let jumlah = 0
          for (const a of w.args) if (a === 0) jumlah++
          w.tulisU32(argc, jumlah)
          w.tulisU32(ukuran, w.args.length)
          return E.SUKSES
        },
        args_get(argv: number, buf: number) {
          let p = buf
          let mulai = 0
          let hitung = 0
          for (let i = 0; i < w.args.length; i++) {
            if (w.args[i] === 0) {
              w.tulisU32(argv + hitung * 4, p)
              w.u8.set(w.args.subarray(mulai, i + 1), p)
              p += i + 1 - mulai
              mulai = i + 1
              hitung++
            }
          }
          return E.SUKSES
        },
        environ_sizes_get(n: number, ukuran: number) {
          let jumlah = 0
          for (const b of w.env) if (b === 0) jumlah++
          w.tulisU32(n, jumlah)
          w.tulisU32(ukuran, w.env.length)
          return E.SUKSES
        },
        environ_get(envp: number, buf: number) {
          let p = buf
          let mulai = 0
          let hitung = 0
          for (let i = 0; i < w.env.length; i++) {
            if (w.env[i] === 0) {
              w.tulisU32(envp + hitung * 4, p)
              w.u8.set(w.env.subarray(mulai, i + 1), p)
              p += i + 1 - mulai
              mulai = i + 1
              hitung++
            }
          }
          return E.SUKSES
        },
        clock_time_get(_id: number, _presisi: bigint, ptr: number) {
          w.tulisU64(ptr, BigInt(Date.now()) * 1_000_000n)
          return E.SUKSES
        },
        fd_write(fd: number, iovs: number, iovsLen: number, ditulis: number): number {
          const f = w.fds[fd]
          if (!f) return E.BADF
          let total = 0
          for (let i = 0; i < iovsLen; i++) {
            const ptr = w.mem.getUint32(iovs + i * 8, true)
            const len = w.mem.getUint32(iovs + i * 8 + 4, true)
            if (len === 0) continue
            const potongan = w.u8.slice(ptr, ptr + len)
            if (f.jenis === 'stdio') {
              f.tulis(potongan)
            } else if (f.jenis === 'berkas') {
              const perlu = f.posisi + len
              if (perlu > f.data.length) {
                const baru = new Uint8Array(perlu)
                baru.set(f.data)
                f.data = baru
              }
              f.data.set(potongan, f.posisi)
              f.posisi += len
            } else {
              return E.ISDIR
            }
            total += len
          }
          w.tulisU32(ditulis, total)
          return E.SUKSES
        },
        fd_read(fd: number, iovs: number, iovsLen: number, dibaca: number): number {
          const f = w.fds[fd]
          if (!f) return E.BADF
          let total = 0
          for (let i = 0; i < iovsLen; i++) {
            const ptr = w.mem.getUint32(iovs + i * 8, true)
            const len = w.mem.getUint32(iovs + i * 8 + 4, true)
            let sumber: Uint8Array
            let posisi: number
            if (f.jenis === 'stdio') {
              sumber = f.baca
              posisi = f.posisi
            } else if (f.jenis === 'berkas') {
              sumber = f.data
              posisi = f.posisi
            } else {
              return E.ISDIR
            }
            const n = Math.max(0, Math.min(len, sumber.length - posisi))
            if (n > 0) w.u8.set(sumber.subarray(posisi, posisi + n), ptr)
            if (f.jenis === 'stdio') f.posisi += n
            else f.posisi += n
            total += n
            if (n < len) break
          }
          w.tulisU32(dibaca, total)
          return E.SUKSES
        },
        fd_seek(fd: number, offset: bigint, whence: number, hasil: number): number {
          const f = w.fds[fd]
          if (!f) return E.BADF
          if (f.jenis === 'dir') return E.BADF
          const ukuran = f.jenis === 'berkas' ? f.data.length : f.jenis === 'stdio' ? f.baca.length : 0
          let posisi: number
          if (whence === 0) posisi = Number(offset)
          else if (whence === 1) posisi = f.posisi + Number(offset)
          else posisi = ukuran + Number(offset)
          if (posisi < 0) return E.INVAL
          f.posisi = posisi
          w.tulisU64(hasil, posisi)
          return E.SUKSES
        },
        fd_close(fd: number) {
          if (fd <= 2 || !w.fds[fd]) return E.BADF
          if (w.fds[fd]!.jenis === 'berkas') {
            const f = w.fds[fd] as Extract<Fd, { jenis: 'berkas' }>
            if (f.jalur !== '/dev/null') w.berkas.set(f.jalur, f.data)
          }
          w.fds[fd] = undefined as unknown as Fd
          return E.SUKSES
        },
        fd_fdstat_get(fd: number, ptr: number): number {
          const f = w.fds[fd]
          if (!f) return E.BADF
          w.mem.setUint8(ptr, f.jenis === 'dir' ? TIPE_DIR : f.jenis === 'stdio' ? TIPE_CHAR : TIPE_BERKAS)
          w.mem.setUint16(ptr + 2, 0, true)
          w.tulisU64(ptr + 8, 0xffffffffffffffffn)
          w.tulisU64(ptr + 16, 0xffffffffffffffffn)
          return E.SUKSES
        },
        fd_filestat_get(fd: number, ptr: number): number {
          const f = w.fds[fd]
          if (!f) return E.BADF
          if (f.jenis === 'dir') {
            w.tulisFilestat(ptr, f.jalur, TIPE_DIR)
          } else if (f.jenis === 'berkas') {
            w.tulisFilestat(ptr, f.jalur, TIPE_BERKAS)
          } else {
            w.tulisFilestat(ptr, '/dev/null', TIPE_CHAR)
          }
          return E.SUKSES
        },
        fd_filestat_set_size(fd: number, ukuran: bigint): number {
          const f = w.fds[fd]
          if (!f || f.jenis !== 'berkas') return E.BADF
          const baru = new Uint8Array(Number(ukuran))
          baru.set(f.data.subarray(0, Math.min(f.data.length, baru.length)))
          f.data = baru
          return E.SUKSES
        },
        fd_readdir(fd: number, buf: number, bufLen: number, cookie: number, bufused: number): number {
          const f = w.fds[fd]
          if (!f || f.jenis !== 'dir') return E.NOTDIR
          const anak: { nama: string; tipe: number }[] = []
          const prefiks = f.jalur === '/' ? '/' : f.jalur + '/'
          for (const d of w.dir) {
            if (d !== prefiks && d.startsWith(prefiks) && !d.slice(prefiks.length).includes('/')) {
              anak.push({ nama: d.slice(prefiks.length), tipe: TIPE_DIR })
            }
          }
          for (const b of w.berkas.keys()) {
            if (b.startsWith(prefiks) && !b.slice(prefiks.length).includes('/')) {
              anak.push({ nama: b.slice(prefiks.length), tipe: TIPE_BERKAS })
            }
          }
          anak.sort((a, b) => (a.nama < b.nama ? -1 : a.nama > b.nama ? 1 : 0))
          let posisi = 0
          let i = Number(cookie)
          while (i < anak.length) {
            const { nama, tipe } = anak[i]!
            const namaBuf = enc.encode(nama)
            const butuh = 24 + namaBuf.length
            if (posisi + butuh > bufLen) {
              if (posisi === 0) return E.INVAL
              break
            }
            const at = buf + posisi
            w.tulisU64(at, i + 1)
            w.tulisU64(at + 8, i + 1)
            w.tulisU32(at + 16, namaBuf.length)
            w.mem.setUint8(at + 20, tipe)
            w.u8.set(namaBuf, at + 24)
            posisi += butuh
            i++
          }
          w.tulisU32(bufused, posisi)
          return E.SUKSES
        },
        fd_prestat_get(fd: number, ptr: number): number {
          const f = w.fds[fd]
          if (!f || f.jenis !== 'dir' || fd !== 3) return E.BADF
          w.mem.setUint8(ptr, 0)
          w.tulisU32(ptr + 4, 1)
          return E.SUKSES
        },
        fd_prestat_dir_name(fd: number, ptr: number, len: number): number {
          const f = w.fds[fd]
          if (!f || f.jenis !== 'dir' || fd !== 3) return E.BADF
          w.u8.set(enc.encode('/').subarray(0, len), ptr)
          return E.SUKSES
        },
        fd_sync() {
          return E.SUKSES
        },
        fd_datasync() {
          return E.SUKSES
        },
        path_open(
          dirfd: number,
          _flags: number,
          jalurPtr: number,
          jalurLen: number,
          _oflags: number,
          _rights: bigint,
          _rightsInh: bigint,
          _fdflags: number,
          hasilFd: number,
        ): number {
          const jalur = w.bacaString(jalurPtr, jalurLen)
          const abs = w.resolusi(dirfd, jalur)
          if (abs === null) return E.BADF
          if (w.berkas.has(abs)) {
            const isi = w.berkas.get(abs)!
            const fd = w.bukaBaru({ jenis: 'berkas', jalur: abs, data: isi.slice(), posisi: 0 })
            w.tulisU32(hasilFd, fd)
            return E.SUKSES
          }
          if (w.dir.has(abs)) {
            const fd = w.bukaBaru({ jenis: 'dir', jalur: abs })
            w.tulisU32(hasilFd, fd)
            return E.SUKSES
          }
          return E.NOENT
        },
        path_filestat_get(dirfd: number, _flags: number, ptr: number, len: number, out: number): number {
          const abs = w.resolusi(dirfd, w.bacaString(ptr, len))
          if (abs === null) return E.BADF
          const tipe = w.tipeJalur(abs)
          if (tipe === null) return E.NOENT
          w.tulisFilestat(out, abs, tipe)
          return E.SUKSES
        },
        path_create_directory(dirfd: number, ptr: number, len: number): number {
          const abs = w.resolusi(dirfd, w.bacaString(ptr, len))
          if (abs === null) return E.BADF
          w.tambahDir(abs)
          return E.SUKSES
        },
        path_unlink_file(dirfd: number, ptr: number, len: number): number {
          const abs = w.resolusi(dirfd, w.bacaString(ptr, len))
          if (abs === null) return E.BADF
          if (!w.berkas.delete(abs)) return E.NOENT
          return E.SUKSES
        },
        path_remove_directory(dirfd: number, ptr: number, len: number): number {
          const abs = w.resolusi(dirfd, w.bacaString(ptr, len))
          if (abs === null) return E.BADF
          if (!w.dir.delete(abs)) return E.NOENT
          return E.SUKSES
        },
        path_rename(dirfd: number, p1: number, l1: number, dirfd2: number, p2: number, l2: number): number {
          const dari = w.resolusi(dirfd, w.bacaString(p1, l1))
          const ke = w.resolusi(dirfd2, w.bacaString(p2, l2))
          if (dari === null || ke === null) return E.BADF
          const isi = w.berkas.get(dari)
          if (!isi) return E.NOENT
          w.berkas.set(ke, isi)
          w.berkas.delete(dari)
          return E.SUKSES
        },
        path_link(dirfd: number, _f: number, p1: number, l1: number, dirfd2: number, p2: number, l2: number): number {
          const dari = w.resolusi(dirfd, w.bacaString(p1, l1))
          const ke = w.resolusi(dirfd2, w.bacaString(p2, l2))
          if (dari === null || ke === null) return E.BADF
          const isi = w.berkas.get(dari)
          if (!isi) return E.NOENT
          w.berkas.set(ke, isi)
          return E.SUKSES
        },
        path_symlink(): number {
          return E.NOSYS
        },
        path_readlink(): number {
          return E.INVAL
        },
        poll_oneoff(): number {
          return E.NOSYS
        },
        sched_yield() {
          return E.SUKSES
        },
        proc_exit(kode: number) {
          w.kodeKeluar = kode
          w.dihentikan = true
          throw new KeluarWasi(kode)
        },
      },
    }
  }
}

export class KeluarWasi extends Error {
  kode: number
  constructor(kode: number) {
    super(`keluar ${kode}`)
    this.kode = kode
  }
}
