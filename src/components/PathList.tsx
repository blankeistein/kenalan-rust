import { ArrowRightIcon } from 'lucide-react'
import { cn } from 'cn'
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import {
  LessonPath,
  LessonPathDescription,
  LessonPathHeader,
  LessonPathItem,
  LessonPathLabel,
  LessonPathNode,
  LessonPathTitle,
} from '@/components/ui/lesson-path'
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '@/components/ui/popover'
import { RewardChest } from '@/components/ui/reward-chest'
import type { Bab } from '../content/types'
import { subSelesaiBab, type Progress } from '../lib/progress'
import { Inline, judulPolos } from './Inline'

/**
 * Jalur 35 bab dipotong jadi beberapa unit supaya tidak jadi satu lajur panjang.
 * Tiap unit dimulai dari sebuah slug, jadi bab baru yang disisipkan di
 * `urutanBab` otomatis masuk ke unit yang sedang berjalan.
 */
const UNIT = [
  { mulai: 'pengenalan', judul: 'Langkah pertama', isi: 'Sintaks dasar sampai membaca error' },
  { mulai: 'ownership', judul: 'Cara pikir Rust', isi: 'Ownership, tipe data, dan error' },
  { mulai: 'generik-trait', judul: 'Kode yang tumbuh', isi: 'Trait, modul, dan pengujian' },
  { mulai: 'serde-io', judul: 'Layanan dan data', isi: 'JSON, HTTP, database, dan autentikasi' },
  { mulai: 'macro', judul: 'Bengkel veteran', isi: 'Macro, performa, sampai rilis' },
]

type Unit = (typeof UNIT)[number] & { bab: Bab[] }

function bagiUnit(chapters: Bab[]): Unit[] {
  const hasil: Unit[] = []
  for (const bab of chapters) {
    const unit = UNIT.find((u) => u.mulai === bab.slug)
    if (unit || hasil.length === 0) hasil.push({ ...(unit ?? UNIT[0]!), bab: [] })
    hasil[hasil.length - 1]!.bab.push(bab)
  }
  return hasil
}

type Props = {
  chapters: Bab[]
  progress: Progress
}

export function PathList({ chapters, progress }: Props) {
  const berikutnya = chapters.find((c) => !progress.selesai[c.slug])
  const unit = bagiUnit(chapters)

  return (
    <>
      {unit.map((u, i) => {
        const jumlah = u.bab.filter((b) => progress.selesai[b.slug]).length
        // Unit yang sudah atau sedang dijalani berwarna penuh, sisanya pucat.
        const dijalani = jumlah > 0 || u.bab.some((b) => b === berikutnya)
        return (
          <section key={u.mulai} aria-labelledby={`unit-${u.mulai}`} className="min-w-0">
            <LessonPathHeader
              className={cn(
                !dijalani && 'bg-secondary text-secondary-foreground [--edge:var(--secondary-edge)]',
              )}
            >
              <div>
                <LessonPathTitle id={`unit-${u.mulai}`}>
                  {i + 1}. {u.judul}
                </LessonPathTitle>
                <LessonPathDescription>{u.isi}</LessonPathDescription>
              </div>
              <span className="shrink-0 text-xl font-black tabular-nums">
                {jumlah}/{u.bab.length}
                <span className="sr-only"> bab selesai</span>
              </span>
            </LessonPathHeader>

            <LessonPath aria-labelledby={`unit-${u.mulai}`} className="mt-6">
              {u.bab.map((ch) => (
                <LessonPathItem key={ch.slug}>
                  <Simpul bab={ch} berikutnya={ch === berikutnya} progress={progress} />
                </LessonPathItem>
              ))}
              {i === unit.length - 1 ? (
                <LessonPathItem>
                  <RewardChest
                    className="w-28 pt-20"
                    disabled={Boolean(berikutnya)}
                    aria-label={
                      berikutnya
                        ? 'Peti hadiah, terbuka setelah semua bab selesai'
                        : 'Buka peti hadiah'
                    }
                  >
                    Semua {chapters.length} bab tamat!
                  </RewardChest>
                </LessonPathItem>
              ) : null}
            </LessonPath>
          </section>
        )
      })}
    </>
  )
}

function Simpul({
  bab,
  berikutnya,
  progress,
}: {
  bab: Bab
  berikutnya: boolean
  progress: Progress
}) {
  const selesai = Boolean(progress.selesai[bab.slug])
  const ditandai = Object.values(subSelesaiBab(progress, bab.slug)).filter(Boolean).length
  const skor = progress.kuis[bab.slug]
  const keterangan = selesai ? 'sudah selesai' : berikutnya ? 'langkah berikutnya' : 'belum dimulai'

  return (
    <>
      <Popover>
        <PopoverTrigger
          render={
            <LessonPathNode
              // Tidak ada bab yang dikunci: "locked" di sini hanya tampilan pucatnya.
              state={selesai ? 'done' : berikutnya ? 'current' : 'locked'}
              label={`Bab ${bab.number}: ${judulPolos(bab.title)}`}
              stateLabel={keterangan}
              progress={(ditandai / bab.jumlahSubBab) * 100}
              hint={ditandai > 0 ? 'Lanjut' : 'Mulai'}
            >
              {selesai || berikutnya ? undefined : (
                <span className="text-2xl font-black text-secondary-foreground">{bab.number}</span>
              )}
            </LessonPathNode>
          }
        />
        <PopoverContent sideOffset={berikutnya ? 32 : 20}>
          <PopoverHeader>
            <PopoverTitle>
              <Inline text={bab.title} polos />
            </PopoverTitle>
            <PopoverDescription>
              <Inline text={bab.subtitle} polos />
            </PopoverDescription>
          </PopoverHeader>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm font-bold text-muted-foreground">
            <Badge variant="secondary">{bab.level}</Badge>
            <span>{bab.minutes} menit</span>
            <span>
              {ditandai > 0 ? `${ditandai}/` : ''}
              {bab.jumlahSubBab} sub-bab
            </span>
            {skor === undefined ? null : (
              <span>
                Kuis {skor}/{bab.quiz.length}
              </span>
            )}
          </div>
          <a className={cn(buttonVariants(), 'mb-(--depth)')} href={`#/bab/${bab.slug}`}>
            {selesai ? 'Baca ulang' : 'Buka'} bab {bab.number}
            <ArrowRightIcon aria-hidden />
          </a>
        </PopoverContent>
      </Popover>
      <LessonPathLabel className={cn('max-w-40', berikutnya && 'text-foreground')}>
        <Inline text={bab.title} polos />
      </LessonPathLabel>
    </>
  )
}
