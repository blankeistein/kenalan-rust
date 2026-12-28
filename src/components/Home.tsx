import { useEffect, useRef, useState } from 'react'
import { ArrowRightIcon, CodeXmlIcon } from 'lucide-react'
import { cn } from 'cn'
import { buttonVariants } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Pressable } from '@/components/ui/pressable'
import { ProgressRing, ProgressRingContent } from '@/components/ui/progress-ring'
import type { Track } from '../content/types'
import {
  JENJANG,
  babBerikutnyaDiJalur,
  jumlahKode,
  jumlahMenit,
  jumlahSelesai,
  jumlahSoal,
  jumlahSubBab,
} from '../content'
import type { Progress } from '../lib/progress'
import { CodeBlock } from './CodeBlock'
import { Inline } from './Inline'
import { PathList } from './PathList'

type Props = {
  track: Track
  progress: Progress
}

const kodeHalo = `fn main() {
    println!("Halo, dunia!");
}`

const ALASAN = [
  {
    judul: 'Aman tanpa garbage collector.',
    isi: 'Aturan ownership dan borrow checker menangkap data race serta pointer menggantung saat compile, bukan saat produksi.',
  },
  {
    judul: 'Cepat dan hemat.',
    isi: 'Tanpa runtime besar; hasil build setara C untuk tugas yang sama, cocok untuk CLI, layanan jaringan, dan WebAssembly.',
  },
  {
    judul: 'Pesan error yang mengajari.',
    isi: 'Compiler menyebut baris, sebabnya, dan perbaikan yang disarankan. Itu cara tercepat belajar bahasa ini.',
  },
  {
    judul: 'Dipakai di dunia nyata.',
    isi: 'Cargo, rustc, Firefox, dan banyak layanan produksi memakai Rust. Ilmunya langsung terpakai.',
  },
]

const CARA = [
  {
    judul: 'Baca, lalu jalankan',
    isi: 'Setiap contoh menyebut nama berkasnya. Salin ke berkas `src/main.rs` lalu jalankan `cargo run`, atau tempel langsung di editor browser tanpa memasang Rust.',
  },
  {
    judul: 'Latihan dulu, solusi kemudian',
    isi: 'Solusi bisa dibuka kapan saja, tetapi mencoba sepuluh menit sendiri lebih efektif daripada langsung membaca jawaban.',
  },
  {
    judul: 'Kuis memutuskan lanjut atau ulang',
    isi: 'Kalau skor di bawah 70%, baca ulang bagian yang salah sebelum melanjutkan. Bab berikutnya memakai isi bab sebelumnya.',
  },
]

const TUTS = [
  ['R', 'bg-primary text-primary-foreground [--edge:var(--primary-edge)]'],
  ['U', 'bg-pop text-pop-foreground [--edge:var(--pop-edge)]'],
  ['S', 'bg-warning text-warning-foreground [--edge:var(--warning-edge)]'],
  ['T', 'bg-card text-card-foreground [--edge:var(--card-edge)]'],
] as const

/** Kata "Rust" dari empat tuts yang bisa ditekan. Cuma mainan, jadi pembaca layar melewatinya. */
function TutsRust() {
  return (
    <span aria-hidden className="mb-6 flex gap-2.5 [--depth:9px] sm:gap-3">
      {TUTS.map(([huruf, warna]) => (
        <Pressable
          key={huruf}
          tabIndex={-1}
          className={cn(
            'squish grid size-16 cursor-pointer place-items-center rounded-(--radius) text-4xl font-black select-none sm:size-22 sm:text-6xl',
            warna,
          )}
        >
          {huruf}
        </Pressable>
      ))}
    </span>
  )
}

export function Home({ track, progress }: Props) {
  const aksiRef = useRef<HTMLDivElement>(null)
  const [tampilDock, setTampilDock] = useState(false)

  useEffect(() => {
    const el = aksiRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const pengamat = new IntersectionObserver(([entri]) => {
      setTampilDock(!entri!.isIntersecting)
    })
    pengamat.observe(el)
    return () => pengamat.disconnect()
  }, [])

  const { selesai } = progress
  const totalBab = track.chapters.length
  const selesaiTrack = jumlahSelesai(track, selesai)
  const tuntas = selesaiTrack === totalBab
  const persen = totalBab === 0 ? 0 : Math.round((selesaiTrack / totalBab) * 100)
  const babAktif = babBerikutnyaDiJalur(track, selesai)
  const hrefAktif = `#/bab/${babAktif.slug}`

  const labelUtama = tuntas
    ? 'Ulangi dari bab 1'
    : selesaiTrack === 0
      ? 'Mulai bab 1'
      : `Lanjutkan bab ${babAktif.number}`

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pt-6 pb-32 sm:px-6 sm:pt-10">
      <section
        aria-labelledby="judul-utama"
        className="grid items-center gap-12 lg:grid-cols-[1.35fr_1fr]"
      >
        <div>
          <h1
            id="judul-utama"
            className="text-4xl leading-[1.12] font-black text-balance sm:text-5xl sm:leading-[1.12]"
          >
            <TutsRust />
            <span className="sr-only">Rust </span>
            itu keras. Belajarnya dibuat satu langkah kecil.
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-pretty text-muted-foreground">
            Jalur bab dari instalasi sampai proyek CLI, dengan kuis dan latihan yang langsung
            memberi tahu di mana kamu keliru. Semua contoh bisa dijalankan di komputer atau di
            editor browser tanpa memasang apa pun.
          </p>
          <div className="mt-8 flex flex-wrap gap-4" ref={aksiRef}>
            <a className={buttonVariants({ size: 'lg' })} href={hrefAktif}>
              {labelUtama}
              <ArrowRightIcon aria-hidden />
            </a>
            <a className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'px-7')} href="#/editor">
              <CodeXmlIcon aria-hidden />
              Buka editor
            </a>
          </div>
        </div>

        <Card className="items-center gap-4 px-6 text-center">
          <ProgressRing value={persen} aria-label="Progres materi Rust" className="size-36">
            <ProgressRingContent>
              {persen}%
              <span className="mt-1 text-xs font-bold text-muted-foreground">
                {selesaiTrack} dari {totalBab} bab
              </span>
            </ProgressRingContent>
          </ProgressRing>
          <div className="grid gap-1">
            <p className="text-sm font-bold text-muted-foreground">
              {tuntas ? 'Materi Rust tuntas' : 'Langkah berikutnya'}
            </p>
            <h2 className="text-xl leading-tight font-extrabold text-balance">
              {tuntas ? (
                'Semua bab sudah selesai'
              ) : (
                <>
                  {babAktif.number}. <Inline text={babAktif.title} polos />
                </>
              )}
            </h2>
            {tuntas ? null : (
              <p className="text-sm text-muted-foreground">
                {babAktif.minutes} menit, {babAktif.quiz.length} soal kuis
              </p>
            )}
          </div>
        </Card>
      </section>

      <dl className="mt-14 grid grid-cols-2 gap-x-6 gap-y-7 border-y-2 border-border py-7 sm:grid-cols-5">
        <Angka nilai={totalBab} nama="bab materi" />
        <Angka nilai={jumlahSubBab} nama="sub-bab" />
        <Angka nilai={jumlahKode} nama="contoh kode" />
        <Angka nilai={jumlahSoal} nama="soal kuis" />
        <Angka nilai={`${Math.round(jumlahMenit / 60)} jam`} nama="total belajar" />
      </dl>

      <section className="mt-20" aria-labelledby="kenalan-title">
        <h2 id="kenalan-title" className="text-3xl leading-tight font-extrabold">
          Kenalan Rust
        </h2>
        <div className="mt-5 grid items-start gap-10 lg:grid-cols-[1.35fr_1fr]">
          <div>
            <p className="text-lg leading-relaxed text-pretty">
              Rust adalah bahasa pemrograman sistem yang lahir di Mozilla dan kini dirawat Rust
              Foundation bersama komunitasnya. Kecepatannya setara C, tetapi compiler-nya menolak
              banyak bug memori sebelum programnya jalan. Tidak ada garbage collector; memori
              dibebaskan otomatis saat pemilik nilainya keluar dari scope.
            </p>
            <dl className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2">
              {ALASAN.map(({ judul, isi }) => (
                <div key={judul}>
                  <dt className="font-extrabold">{judul}</dt>
                  <dd className="mt-1 leading-relaxed text-pretty text-muted-foreground">{isi}</dd>
                </div>
              ))}
            </dl>
          </div>
          <CodeBlock title="src/main.rs" output="Halo, dunia!" code={kodeHalo} />
        </div>
      </section>

      <section className="mt-20" aria-labelledby="peta-bab">
        <h2 id="peta-bab" className="text-3xl leading-tight font-extrabold">
          Peta bab Rust
        </h2>
        <p className="mt-3 max-w-3xl leading-relaxed text-pretty text-muted-foreground">
          {track.deskripsi}
        </p>
        <p className="mt-3 font-bold">
          {JENJANG.map(
            (jenjang) =>
              `${track.chapters.filter((c) => c.level === jenjang).length} bab ${jenjang}`,
          ).join(', ')}
          .
        </p>

        <div className="mt-8 grid items-start gap-x-10 gap-y-14 lg:grid-cols-2">
          <PathList chapters={track.chapters} progress={progress} />

          <div className="grid gap-12 lg:sticky lg:top-6">
            <section aria-labelledby="cara-title">
              <h2 id="cara-title" className="text-2xl leading-snug font-extrabold">
                Cara memakai materi ini
              </h2>
              <ol className="mt-5 grid gap-6">
                {CARA.map(({ judul, isi }, i) => (
                  <li key={judul} className="flex gap-4">
                    <span
                      aria-hidden
                      className="grid size-9 shrink-0 place-items-center rounded-full bg-secondary font-black text-secondary-foreground"
                    >
                      {i + 1}
                    </span>
                    <div>
                      <h3 className="mt-1 text-lg leading-snug font-extrabold">{judul}</h3>
                      <p className="mt-1 leading-relaxed text-pretty text-muted-foreground">
                        <Inline text={isi} polos />
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            <section
              aria-labelledby="contekan-title"
              className="squish-edge rounded-[calc(var(--radius)*1.35)] bg-pop p-6 text-pop-foreground [--edge:var(--pop-edge)]"
            >
              <h2 id="contekan-title" className="text-2xl leading-snug font-extrabold">
                Butuh contekan cepat?
              </h2>
              <p className="mt-2 leading-relaxed text-pretty">
                Sintaks yang sering dipakai, perintah cargo, dan pesan error compiler yang paling
                sering muncul, dalam satu halaman untuk diintip saat menulis kode.
              </p>
              <a className={cn(buttonVariants(), 'mt-5 mb-(--depth)')} href="#/ringkasan">
                Buka ringkasan
                <ArrowRightIcon aria-hidden />
              </a>
            </section>
          </div>
        </div>
      </section>

      {tampilDock ? (
        <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-4 border-t-2 border-border bg-card px-4 pt-3 pb-[calc(0.75rem+var(--depth)+env(safe-area-inset-bottom,0px))] text-card-foreground transition-[translate] duration-300 ease-(--ease-squish) md:hidden motion-reduce:transition-none starting:translate-y-full">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-muted-foreground">
              Bab {babAktif.number} dari {totalBab}
            </p>
            <p className="truncate font-extrabold">
              <Inline text={babAktif.title} polos />
            </p>
          </div>
          <a className={buttonVariants({ size: 'sm' })} href={hrefAktif}>
            {tuntas ? 'Ulangi' : selesaiTrack === 0 ? 'Mulai' : 'Lanjutkan'}
          </a>
        </div>
      ) : null}
    </div>
  )
}

function Angka({ nilai, nama }: { nilai: number | string; nama: string }) {
  return (
    <div className="flex flex-col-reverse">
      <dt className="text-sm font-bold text-muted-foreground">{nama}</dt>
      <dd className="text-3xl leading-tight font-black tabular-nums">{nilai}</dd>
    </div>
  )
}
