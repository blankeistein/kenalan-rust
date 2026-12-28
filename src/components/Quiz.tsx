import type { RefObject } from 'react'
import { CheckIcon, XIcon } from 'lucide-react'
import { cn } from 'cn'
import { RadioCard, RadioCardGroup, RadioCardTitle } from '@/components/ui/radio-card'
import type { Question } from '../content/types'
import { Inline } from './Inline'

type Props = {
  question: Question
  jawaban: number | null
  diperiksa: boolean
  judulRef: RefObject<HTMLHeadingElement | null>
  onPilih: (opsi: number) => void
}

export function hurufOpsi(i: number): string {
  return String.fromCharCode(65 + i)
}

const WARNA = {
  benar:
    'border-success! bg-[color-mix(in_oklab,var(--success)_16%,var(--card))]! opacity-100! [--edge:var(--success)]!',
  salah:
    'border-destructive! bg-[color-mix(in_oklab,var(--destructive)_14%,var(--card))]! opacity-100! [--edge:var(--destructive)]!',
}

/**
 * Satu soal per layar. Anak panah keyboard dan pembacaan grup ditangani RadioCard;
 * warna tidak pernah jadi satu-satunya penanda benar atau salah, selalu ada ikon
 * dan teks untuk pembaca layar.
 */
export function QuizSoal({ question, jawaban, diperiksa, judulRef, onPilih }: Props) {
  return (
    <section aria-labelledby="quiz-soal">
      <h2
        id="quiz-soal"
        ref={judulRef}
        tabIndex={-1}
        className="text-2xl leading-snug font-black text-balance outline-hidden sm:text-3xl sm:leading-snug"
      >
        <Inline text={question.q} polos />
      </h2>

      <RadioCardGroup
        aria-labelledby="quiz-soal"
        className="mt-8 gap-4"
        value={jawaban}
        onValueChange={(nilai) => onPilih(nilai as number)}
        disabled={diperiksa}
      >
        {question.options.map((opsi, i) => {
          const tanda = !diperiksa
            ? undefined
            : i === question.answer
              ? 'benar'
              : i === jawaban
                ? 'salah'
                : undefined
          return (
            <RadioCard
              key={i}
              value={i}
              className={cn(
                // Kotak huruf dan warna kartu sudah menunjukkan pilihannya.
                'relative py-3.5 [&>[aria-hidden]:last-child]:hidden',
                !diperiksa && 'data-checked:bg-secondary',
                tanda && WARNA[tanda],
              )}
            >
              <span className="flex items-center gap-4">
                <span
                  aria-hidden
                  className={cn(
                    'grid size-8 shrink-0 place-items-center rounded-full bg-muted text-sm font-black text-muted-foreground group-data-checked/radio-card:bg-primary group-data-checked/radio-card:text-primary-foreground',
                    tanda === 'benar' && 'bg-success! text-success-foreground!',
                    tanda === 'salah' && 'bg-destructive! text-destructive-foreground!',
                  )}
                >
                  {tanda === 'benar' ? (
                    <CheckIcon className="size-5 stroke-[3.5]" />
                  ) : tanda === 'salah' ? (
                    <XIcon className="size-5 stroke-[3.5]" />
                  ) : (
                    hurufOpsi(i)
                  )}
                </span>
                <RadioCardTitle className="text-base leading-snug sm:text-lg">
                  <Inline text={opsi} polos />
                </RadioCardTitle>
                {tanda ? (
                  <span className="sr-only">
                    {tanda === 'benar' ? 'Jawaban benar' : 'Jawaban kamu, belum tepat'}
                  </span>
                ) : null}
              </span>
            </RadioCard>
          )
        })}
      </RadioCardGroup>
    </section>
  )
}
