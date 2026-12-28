import { useEffect, useRef, useState } from 'react'
import { CheckIcon, FileCodeIcon, PlayIcon, TerminalIcon, TriangleAlertIcon } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockHeader,
  CodeBlockTitle,
} from '@/components/ui/code-block'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { Progress, ProgressLabel } from '@/components/ui/progress'
import { Spinner } from '@/components/ui/spinner'
import { Typography } from '@/components/ui/typography'
import { MesinRust, type HasilJalan, type KemajuanMuat } from '../lib/miri'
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
    <div className="mx-auto w-full max-w-5xl px-4 pt-4 pb-24 sm:px-6">
      <header>
        <Typography variant="h1">Editor kode</Typography>
        <Typography variant="lead" className="mt-3 max-w-3xl text-lg">
          Tulis kode Rust, lalu tekan Jalankan. Kompiler asli (rustc + Miri) berjalan di dalam
          browser, jadi tidak ada kode yang dikirim ke server.
        </Typography>
      </header>

      <CodeBlock className="mt-8 focus-within:border-ring">
        <CodeBlockHeader className="flex-wrap gap-y-3 py-3">
          <CodeBlockTitle>
            <FileCodeIcon aria-hidden />
            <span className="truncate">{dariLatihan ?? 'main.rs'}</span>
          </CodeBlockTitle>
          <CodeBlockActions className="gap-3 max-sm:ms-0 max-sm:w-full">
            <NativeSelect
              size="sm"
              aria-label="Contoh kode"
              className="max-sm:flex-1"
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
              {indeksContoh < 0 ? (
                <NativeSelectOption value={-1}>Dari latihan</NativeSelectOption>
              ) : null}
              {CONTOH_RUST.map((c, i) => (
                <NativeSelectOption key={c.nama} value={i}>
                  {c.nama}
                </NativeSelectOption>
              ))}
            </NativeSelect>
            <Button size="sm" onClick={jalankan} disabled={sibuk}>
              {sibuk ? <Spinner aria-label="Memuat" /> : <PlayIcon className="fill-current" />}
              {sibuk ? 'Menjalankan' : 'Jalankan'}
            </Button>
          </CodeBlockActions>
        </CodeBlockHeader>
        <CodeEditor
          kode={kode}
          onUbah={setKode}
          onJalankan={() => {
            void jalankan()
          }}
        />
      </CodeBlock>
      <p className="mt-3 text-sm text-muted-foreground max-sm:hidden">
        Ctrl/⌘ + Enter untuk menjalankan. Tab menyisipkan 4 spasi.
      </p>

      <div className="mt-8 grid grid-cols-1 gap-5">
        {sedangMemuat ? (
          <Progress value={persen}>
            <ProgressLabel role="status">
              {muat?.tahap === 'compiler'
                ? muat.dariCache
                  ? 'Memuat kompiler Rust dari cache…'
                  : 'Memuat kompiler Rust (±55 MB, unduhan ini disimpan untuk seterusnya)…'
                : `Menyiapkan pustaka standar${muat?.dariCache ? ' dari cache' : ''}… ${muat?.selesai ?? 0}/${muat?.total ?? 0}`}
            </ProgressLabel>
          </Progress>
        ) : null}

        {galat ? <Keluaran judul="Tidak bisa menjalankan" isi={galat} galat /> : null}

        {hasil ? (
          <>
            <div className="flex flex-wrap items-center gap-3" role="status">
              <Badge variant={hasil.kode === 0 ? 'success' : 'destructive'}>
                {hasil.kode === 0 ? <CheckIcon aria-hidden /> : <TriangleAlertIcon aria-hidden />}
                {hasil.kode === 0
                  ? 'Selesai'
                  : salahKompilasi
                    ? 'Error kompilasi'
                    : `Keluar dengan kode ${hasil.kode}`}
              </Badge>
              <span className="text-sm font-bold text-muted-foreground tabular-nums">
                {hasil.ms} ms
                {sumberMuat === null
                  ? ''
                  : sumberMuat
                    ? ', kompiler dari cache'
                    : ', kompiler baru diunduh'}
              </span>
            </div>

            {hasil.stderr.trim() ? (
              <Keluaran
                judul={salahKompilasi ? 'Pesan kompiler' : 'Galat'}
                isi={hasil.stderr.trimEnd()}
                galat
              />
            ) : null}

            {hasil.stdout.trim() || hasil.kode === 0 ? (
              <Keluaran judul="Keluaran" isi={hasil.stdout.trimEnd() || '(tidak ada keluaran)'} />
            ) : null}
          </>
        ) : null}
      </div>

      <p className="mt-8 max-w-3xl text-sm leading-relaxed text-pretty text-muted-foreground">
        Ini Miri, interpreter Rust untuk belajar. Type check dan pesan error-nya sama dengan rustc,
        tetapi kode berjalan jauh lebih lambat daripada hasil kompilasi asli, dan FFI atau berkas di
        komputer Anda tidak tersedia.
      </p>
    </div>
  )
}

function Keluaran({ judul, isi, galat = false }: { judul: string; isi: string; galat?: boolean }) {
  const Ikon = galat ? TriangleAlertIcon : TerminalIcon
  return (
    <CodeBlock variant={galat ? 'destructive' : 'default'} role={galat ? 'alert' : undefined}>
      <CodeBlockHeader>
        <CodeBlockTitle>
          <Ikon aria-hidden />
          {judul}
        </CodeBlockTitle>
      </CodeBlockHeader>
      <CodeBlockContent>
        <span className="whitespace-pre">{isi}</span>
      </CodeBlockContent>
    </CodeBlock>
  )
}
