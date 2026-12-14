import { useEffect, useRef, useState } from 'react'
import { MesinRust, type HasilJalan, type KemajuanMuat } from '../lib/miri'
import { Icon } from './Icon'
import { CodeEditor } from './CodeEditor'
import { ambilDraf } from '../lib/draf'

type Contoh = { nama: string; kode: string }

const CONTOH_RUST: Contoh[] = [
  {
    nama: 'Halo dunia',
    kode: `fn main() {
    println!("Halo, Rust!");
}
`,
  },
  {
    nama: 'Variabel & tipe',
    kode: `fn main() {
    let nama = "Rust";
    let tahun: u32 = 2015;
    let mut skor = 8;
    skor += 2;

    println!("{nama} lahir tahun {tahun}, skor {skor}");
    println!("2 + 3 = {}", 2 + 3);
    println!("7 / 2 = {}, sisa {}", 7 / 2, 7 % 2);
}
`,
  },
  {
    nama: 'Kepemilikan (ownership)',
    kode: `fn hitung_panjang(s: &String) -> usize {
    s.len()
}

fn main() {
    let teks = String::from("belajar");
    println!("panjang = {}", hitung_panjang(&teks));

    let a = teks; // dipindah (move), bukan disalin
    println!("a = {a}");
    // println!("{teks}"); // error: teks sudah tidak valid
}
`,
  },
  {
    nama: 'Struct & method',
    kode: `struct Siswa {
    nama: String,
    nilai: u32,
}

impl Siswa {
    fn baru(nama: &str, nilai: u32) -> Self {
        Siswa { nama: nama.to_string(), nilai }
    }

    fn lulus(&self) -> bool {
        self.nilai >= 75
    }
}

fn main() {
    let siswa = Siswa::baru("Sari", 82);
    println!("{} -> {}", siswa.nama, if siswa.lulus() { "lulus" } else { "belum" });
}
`,
  },
  {
    nama: 'Vec, iterator, match',
    kode: `fn main() {
    let angka = vec![3, 1, 4, 1, 5, 9];
    let total: i32 = angka.iter().sum();
    let genap: Vec<&i32> = angka.iter().filter(|n| **n % 2 == 0).collect();

    println!("total = {total}");
    println!("genap = {genap:?}");

    match angka.first() {
        Some(n) if *n > 2 => println!("awal besar: {n}"),
        Some(n) => println!("awal kecil: {n}"),
        None => println!("kosong"),
    }
}
`,
  },
  {
    nama: 'Result & ?',
    kode: `fn bagi(a: i32, b: i32) -> Result<i32, String> {
    if b == 0 {
        return Err(String::from("pembagi nol"));
    }
    Ok(a / b)
}

fn main() {
    for (a, b) in [(10, 2), (9, 0)] {
        match bagi(a, b) {
            Ok(hasil) => println!("{a} / {b} = {hasil}"),
            Err(e) => println!("gagal: {e}"),
        }
    }
}
`,
  },
]

export function Playground() {
  const [kode, setKode] = useState(CONTOH_RUST[0]!.kode)
  const [indeksContoh, setIndeksContoh] = useState(0)
  const [dariLatihan, setDariLatihan] = useState<string | null>(null)
  const [hasil, setHasil] = useState<HasilJalan | null>(null)
  const [galat, setGalat] = useState<string | null>(null)
  const [sibuk, setSibuk] = useState(false)
  const [muat, setMuat] = useState<KemajuanMuat | null>(null)
  const [sumberMuat, setSumberMuat] = useState<boolean | null>(null)

  const mesin = useRef<MesinRust | null>(null)

  function buatMesin(): MesinRust {
    const m = new MesinRust()
    m.onKemajuan = (k) => {
      setMuat(k)
      if (k.tahap === 'compiler') setSumberMuat(k.dariCache ?? false)
    }
    mesin.current = m
    return m
  }

  useEffect(() => {
    const m = buatMesin()
    return () => m.hancurkan()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const draf = ambilDraf()
    if (!draf) return
    setKode(draf.kode)
    setIndeksContoh(-1)
    setDariLatihan(draf.judul ?? 'Latihan')
  }, [])

  const sedangMemuat = sibuk && muat !== null
  const persen = muat
    ? muat.tahap === 'compiler'
      ? 4
      : Math.round(4 + (muat.selesai / Math.max(1, muat.total)) * 96)
    : 0

  async function jalankan() {
    if (sibuk) return
    setSibuk(true)
    setGalat(null)
    setHasil(null)
    try {
      const m = mesin.current ?? buatMesin()
      setHasil(await m.jalankan(kode))
    } catch (e) {
      setGalat(e instanceof Error ? e.message : 'Terjadi kesalahan tak terduga.')
    } finally {
      setSibuk(false)
      setMuat(null)
    }
  }

  const salahKompilasi = hasil ? /^error(\[|:)/m.test(hasil.stderr) : false

  return (
    <div className="pg">
      <header className="pg__head">
        <div className="chip chip--tonal">
          <Icon name="code" size={14} />
          WebAssembly · rustc + Miri
          {sumberMuat === null ? null : sumberMuat ? ' · dari cache' : ' · baru diunduh'}
        </div>
        <h1 className="pg__title">Editor kode</h1>
        <p className="pg__lead">
          Tulis kode Rust, lalu tekan Jalankan. Kompiler asli (rustc + Miri) berjalan di dalam
          browser — tidak ada kode yang dikirim ke server.
        </p>
      </header>

      <div className="pg__toolbar">
        <label className="pg__pilih">
          <span className="pg__pilih-label">Contoh</span>
          <select
            value={indeksContoh}
            onChange={(e) => {
              const i = Number(e.target.value)
              setIndeksContoh(i)
              setDariLatihan(null)
              setKode(CONTOH_RUST[i]!.kode)
              setHasil(null)
              setGalat(null)
            }}
          >
            {indeksContoh < 0 ? <option value={-1}>Dari latihan</option> : null}
            {CONTOH_RUST.map((c, i) => (
              <option key={c.nama} value={i}>
                {c.nama}
              </option>
            ))}
          </select>
        </label>

        <button className="btn btn--filled btn--sm pg__jalan" onClick={jalankan} disabled={sibuk}>
          <Icon name="chevronRight" size={16} />
          {sibuk ? 'Menjalankan…' : 'Jalankan'}
        </button>
      </div>

      <div className="pg__editor">
        <div className="pg__chrome">
          <span className="pg__dots" aria-hidden="true">
            <span className="pg__dot" />
            <span className="pg__dot" />
            <span className="pg__dot" />
          </span>
          <span className="pg__file">{dariLatihan ? 'latihan.rs' : 'main.rs'}</span>
          <span className="pg__chrome-note">
            <Icon name="terminal" size={13} />
            {dariLatihan ?? 'Rust · Miri'}
          </span>
        </div>
        <CodeEditor
          kode={kode}
          onUbah={setKode}
          onJalankan={() => {
            void jalankan()
          }}
        />
      </div>

      <div className="pg__aksi">
        <span className="pg__petunjuk">Ctrl/⌘ + Enter untuk menjalankan · Tab = 4 spasi</span>
      </div>

      {sibuk && sedangMemuat ? (
        <div className="pg__muat" role="status">
          <div className="pg__muat-teks">
            {muat?.tahap === 'compiler'
              ? muat.dariCache
                ? 'Memuat kompiler Rust dari cache…'
                : 'Memuat kompiler Rust (±57 MB, unduhan ini disimpan untuk seterusnya)…'
              : `Menyiapkan pustaka standar${muat?.dariCache ? ' dari cache' : ''}… ${muat?.selesai ?? 0}/${muat?.total ?? 0}`}
          </div>
          <div className="pg__bar">
            <div className="pg__bar-isi" style={{ width: `${persen}%` }} />
          </div>
        </div>
      ) : null}

      {galat ? (
        <div className="pg__keluaran pg__keluaran--galat" role="alert">
          <div className="pg__keluaran-head">
            <Icon name="warn" size={16} />
            Tidak bisa menjalankan
          </div>
          <pre>{galat}</pre>
        </div>
      ) : null}

      {hasil ? (
        <>
          <div className="pg__status">
            <span className={`chip ${hasil.kode === 0 ? 'chip--primary' : 'chip--tertiary'}`}>
              {hasil.kode === 0
                ? 'Selesai'
                : salahKompilasi
                  ? 'Error kompilasi'
                  : `Keluar dengan kode ${hasil.kode}`}
            </span>
            <span className="pg__waktu">{hasil.ms} ms</span>
          </div>

          {hasil.stderr.trim() ? (
            <div className="pg__keluaran pg__keluaran--galat">
              <div className="pg__keluaran-head">
                <Icon name="warn" size={16} />
                {salahKompilasi ? 'Pesan kompiler' : 'Galat'}
              </div>
              <pre>{hasil.stderr.trimEnd()}</pre>
            </div>
          ) : null}

          {hasil.stdout.trim() || hasil.kode === 0 ? (
            <div className="pg__keluaran">
              <div className="pg__keluaran-head">
                <Icon name="terminal" size={16} />
                Keluaran
              </div>
              <pre>{hasil.stdout.trimEnd() || '(tidak ada keluaran)'}</pre>
            </div>
          ) : null}
        </>
      ) : null}

      <p className="pg__catatan">
        Catatan: ini Miri, interpreter Rust untuk belajar. Type check dan pesan error-nya sama dengan{' '}
        <code>rustc</code>, tetapi kode berjalan jauh lebih lambat daripada hasil kompilasi asli, dan
        FFI/berkas di komputer Anda tidak tersedia.
      </p>
    </div>
  )
}
