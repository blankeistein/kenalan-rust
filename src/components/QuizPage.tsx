import { useEffect, useRef, useState } from 'react'
import { ArrowRightIcon, CheckIcon, StarIcon, XIcon } from 'lucide-react'
import { cn } from 'cn'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { confetti } from '@/components/ui/confetti'
import { Progress } from '@/components/ui/progress'
import type { Bab, Question } from '../content/types'
import { babBerikutnya } from '../content'
import { Inline } from './Inline'
import { QuizSoal, hurufOpsi } from './Quiz'

type Props = {
  chapter: Bab
  skorKuis?: number
  onQuiz: (skor: number) => void
}

function pesanSkor(skor: number, total: number): string {
  const rasio = total === 0 ? 0 : skor / total
  if (rasio === 1) return 'Semua benar. Bab ini benar-benar sudah di tanganmu.'
  if (rasio >= 0.7) return 'Sudah kuat. Yang terlewat cuma beberapa detail kecil.'
  if (rasio >= 0.4) return 'Separuh jalan. Baca ulang sub-bab yang masih bingung, lalu ulangi kuisnya.'
  return 'Masih banyak yang kabur. Kembali ke materi, lalu coba lagi. Kuisnya bisa diulang kapan saja.'
}

/** Tiga bintang hanya untuk semua benar, dua untuk batas lulus 70%. */
function bintangSkor(skor: number, total: number): number {
  if (skor === total) return 3
  if (skor / total >= 0.7) return 2
  return skor > 0 ? 1 : 0
}

/** Mengacak urutan pilihan tiap soal, supaya posisi jawaban tidak bisa dihafal. */
function acakPilihan(soal: Question[]): Question[] {
  return soal.map((q) => {
    const urutan = q.options.map((_, i) => i)
    for (let i = urutan.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[urutan[i], urutan[j]] = [urutan[j]!, urutan[i]!]
    }
    return { ...q, options: urutan.map((i) => q.options[i]!), answer: urutan.indexOf(q.answer) }
  })
}

/**
 * Kuis sebagai halaman sendiri (#/kuis/<slug>), bukan tab di dalam materi:
 * satu soal per layar, tombol Sebelumnya dan Periksa/Lanjut, lalu layar hasil
 * dengan kunci tiap soal. Fokus pindah ke judul soal setiap kali
 * soal berganti supaya pembaca layar dan pengguna keyboard tahu posisinya.
 */
export function QuizPage({ chapter, skorKuis, onQuiz }: Props) {
  const [soal, setSoal] = useState(() => acakPilihan(chapter.quiz))
  const total = soal.length

  const [indeks, setIndeks] = useState(0)
  const [jawaban, setJawaban] = useState<(number | null)[]>(() => soal.map(() => null))
  const [diperiksa, setDiperiksa] = useState<boolean[]>(() => soal.map(() => false))
  const [selesai, setSelesai] = useState(false)
  const [skorAkhir, setSkorAkhir] = useState(0)

  const judulRef = useRef<HTMLHeadingElement>(null)
  const hasilRef = useRef<HTMLHeadingElement>(null)
  const materiHref = `#/bab/${chapter.slug}`

  useEffect(() => {
    const target = selesai ? hasilRef.current : judulRef.current
    target?.focus()
  }, [indeks, selesai])

  useEffect(() => {
    if (selesai && bintangSkor(skorAkhir, total) >= 2) confetti(hasilRef.current)
  }, [selesai, skorAkhir, total])

  if (total === 0) {
    return (
      <article className="mx-auto w-full max-w-2xl px-4 py-16 sm:px-6">
        <h1 className="text-3xl font-black">Kuis belum tersedia</h1>
        <p className="mt-2 mb-6 text-muted-foreground">
          Bab ini belum punya soal. Kembali ke materinya dulu.
        </p>
        <a className={buttonVariants()} href={materiHref}>
          Kembali ke materi
        </a>
      </article>
    )
  }

  const soalAktif = soal[indeks]!
  const sudahDiperiksa = Boolean(diperiksa[indeks])
  const belumDijawab = jawaban[indeks] === null
  const soalTerakhir = indeks === total - 1
  const benar = sudahDiperiksa && jawaban[indeks] === soalAktif.answer
  const terjawab = diperiksa.filter(Boolean).length

  const pilih = (opsi: number) => {
    setJawaban((lama) => lama.map((nilai, i) => (i === indeks ? opsi : nilai)))
  }

  const periksa = () => {
    if (belumDijawab) return
    setDiperiksa((lama) => lama.map((nilai, i) => (i === indeks ? true : nilai)))
  }

  const lanjut = () => {
    if (!sudahDiperiksa) return
    if (!soalTerakhir) {
      setIndeks(indeks + 1)
      return
    }
    const skor = soal.reduce((n, q, i) => n + (jawaban[i] === q.answer ? 1 : 0), 0)
    setSkorAkhir(skor)
    setSelesai(true)
    onQuiz(skor)
  }

  const ulangi = () => {
    setSoal(acakPilihan(chapter.quiz))
    setJawaban(soal.map(() => null))
    setDiperiksa(soal.map(() => false))
    setIndeks(0)
    setSkorAkhir(0)
    setSelesai(false)
  }

  const sesudah = babBerikutnya(chapter.slug)

  if (selesai) {
    const bintang = bintangSkor(skorAkhir, total)
    return (
      <article
        aria-labelledby="hasil-kuis"
        className="mx-auto grid w-full max-w-2xl justify-items-center gap-10 px-4 py-10 sm:px-6"
      >
        <div className="grid justify-items-center gap-3 text-center">
          <div role="img" aria-label={`${bintang} dari 3 bintang`} className="mb-3 flex items-end gap-3">
            {[1, 2, 3].map((n) => (
              <StarIcon
                key={n}
                style={{ transitionDelay: `${n * 180}ms` }}
                className={cn(
                  'size-20 stroke-[1.5] transition-[scale,rotate] duration-600 ease-(--ease-release) motion-reduce:transition-none sm:size-24 starting:scale-0 starting:-rotate-45',
                  n === 2 && 'mb-4',
                  n <= bintang
                    ? 'fill-pop text-pop-edge drop-shadow-[0_var(--depth)_0_var(--pop-edge)]'
                    : 'fill-muted text-border',
                )}
              />
            ))}
          </div>
          <h1
            id="hasil-kuis"
            ref={hasilRef}
            tabIndex={-1}
            className="text-4xl font-black outline-hidden sm:text-5xl"
          >
            Skor kamu {skorAkhir} dari {total}
          </h1>
          <p className="max-w-md text-lg text-pretty text-muted-foreground">
            {pesanSkor(skorAkhir, total)}
          </p>
        </div>

        <div className="flex w-full flex-col gap-4 sm:flex-row sm:flex-wrap sm:justify-center">
          {/* Di bawah batas lulus, langkah yang disarankan adalah membaca ulang. */}
          {sesudah && bintang >= 2 ? (
            <a className={buttonVariants()} href={`#/bab/${sesudah.slug}`}>
              Bab berikutnya <ArrowRightIcon aria-hidden />
            </a>
          ) : null}
          <a
            className={buttonVariants({ variant: bintang >= 2 ? 'outline' : 'default' })}
            href={materiHref}
          >
            Kembali ke materi
          </a>
          <Button variant="outline" onClick={ulangi}>
            Ulangi kuis
          </Button>
          {sesudah && bintang < 2 ? (
            <a className={buttonVariants({ variant: 'outline' })} href={`#/bab/${sesudah.slug}`}>
              Bab berikutnya
            </a>
          ) : null}
        </div>

        <Card className="w-full gap-0 py-2">
          <h2 className="px-6 pt-4 pb-2 text-xl font-extrabold">Jawabanmu</h2>
          <ol className="divide-y-2 divide-border">
            {soal.map((q, i) => {
              const dipilih = jawaban[i]
              const tepat = dipilih === q.answer
              const Tanda = tepat ? CheckIcon : XIcon
              return (
                <li key={i} className="flex gap-4 px-6 py-4">
                  <span
                    className={cn(
                      'grid size-8 shrink-0 place-items-center rounded-full',
                      tepat
                        ? 'bg-success text-success-foreground'
                        : 'bg-destructive text-destructive-foreground',
                    )}
                  >
                    <Tanda aria-label={tepat ? 'Benar' : 'Belum tepat'} className="size-5 stroke-[3.5]" />
                  </span>
                  <div className="grid min-w-0 gap-1">
                    <p className="font-bold">
                      <Inline text={q.q} polos />
                    </p>
                    {tepat || dipilih === null || dipilih === undefined ? null : (
                      <p className="text-muted-foreground">
                        Jawabanmu: {hurufOpsi(dipilih)}. <Inline text={q.options[dipilih] ?? ''} polos />
                      </p>
                    )}
                    <p className={tepat ? 'text-muted-foreground' : undefined}>
                      Benar: {hurufOpsi(q.answer)}. <Inline text={q.options[q.answer] ?? ''} polos />
                    </p>
                  </div>
                </li>
              )
            })}
          </ol>
        </Card>
      </article>
    )
  }

  return (
    <article className="flex flex-1 flex-col">
      <header className="mx-auto w-full max-w-3xl px-4 pt-2 sm:px-6">
        <div className="flex items-center gap-4">
          <a
            className={buttonVariants({ variant: 'ghost', size: 'icon' })}
            href={materiHref}
            aria-label="Keluar dari kuis, kembali ke materi"
          >
            <XIcon aria-hidden />
          </a>
          <Progress
            className="flex-1"
            value={(terjawab / total) * 100}
            aria-label="Kemajuan kuis"
            getAriaValueText={() => `${terjawab} dari ${total} soal dijawab`}
          />
          <span className="text-lg font-black tabular-nums">
            <span className="sr-only">Soal </span>
            {indeks + 1}/{total}
          </span>
        </div>
        <h1 className="mt-6 text-center font-bold text-balance text-muted-foreground">
          Kuis bab {chapter.number}: <Inline text={chapter.title} polos />
          {skorKuis !== undefined ? `. Skor terbaik ${skorKuis}/${total}` : ''}
        </h1>
      </header>

      <div
        key={indeks}
        className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 py-8 transition-[translate,opacity] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:justify-center sm:px-6 starting:translate-x-12 starting:opacity-0"
      >
        <QuizSoal
          question={soalAktif}
          jawaban={jawaban[indeks] ?? null}
          diperiksa={sudahDiperiksa}
          judulRef={judulRef}
          onPilih={pilih}
        />
      </div>

      <footer
        className={cn(
          'sticky bottom-0 z-20 border-t-2 border-border bg-background transition-colors duration-200',
          sudahDiperiksa &&
            (benar
              ? 'border-success bg-[color-mix(in_oklab,var(--success)_18%,var(--background))]'
              : 'border-destructive bg-[color-mix(in_oklab,var(--destructive)_14%,var(--background))]'),
        )}
      >
        <div className="mx-auto flex max-w-3xl items-center gap-x-6 gap-y-4 px-4 pt-4 pb-[calc(var(--depth)+1rem)] max-sm:flex-col max-sm:items-stretch sm:min-h-28 sm:px-6">
          <div role="status" className="min-w-0 flex-1 empty:max-sm:hidden">
            {sudahDiperiksa ? (
              <div className="flex items-start gap-4 transition-[translate,opacity] duration-300 ease-(--ease-release) motion-reduce:transition-none starting:translate-y-6 starting:opacity-0">
                <span
                  aria-hidden
                  className={cn(
                    'grid size-11 shrink-0 place-items-center rounded-full [&_svg]:size-6 [&_svg]:stroke-[3.5]',
                    benar
                      ? 'bg-success text-success-foreground'
                      : 'bg-destructive text-destructive-foreground',
                  )}
                >
                  {benar ? <CheckIcon /> : <XIcon />}
                </span>
                <div>
                  <p className="text-xl leading-snug font-black">
                    {benar
                      ? 'Benar!'
                      : `Belum tepat. Jawabannya ${hurufOpsi(soalAktif.answer)}.`}
                  </p>
                  <p className="mt-0.5 leading-relaxed text-pretty">
                    <Inline text={soalAktif.explain} polos />
                  </p>
                </div>
              </div>
            ) : null}
          </div>

          <div className="flex shrink-0 gap-4">
            {indeks > 0 ? (
              <Button
                variant="outline"
                className="px-5 max-sm:flex-1"
                onClick={() => setIndeks(indeks - 1)}
              >
                Sebelumnya
              </Button>
            ) : null}
            {sudahDiperiksa ? (
              // Tombol terpisah, supaya menerima fokus dan Enter langsung melanjutkan.
              <Button
                key="lanjut"
                autoFocus
                className={cn(
                  'max-sm:flex-1',
                  benar && 'bg-success text-success-foreground [--edge:var(--success-edge)]',
                )}
                variant={benar ? 'default' : 'destructive'}
                onClick={lanjut}
              >
                {soalTerakhir ? 'Lihat hasil' : 'Lanjut'}
              </Button>
            ) : (
              <Button key="periksa" className="max-sm:flex-1" disabled={belumDijawab} onClick={periksa}>
                Periksa
              </Button>
            )}
          </div>
        </div>
      </footer>
    </article>
  )
}
