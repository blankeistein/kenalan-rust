import type { RefObject } from 'react'
import type { Question } from '../content/types'
import { Icon } from './Icon'
import { Inline } from './Prose'

type Props = {
  question: Question
  nomor: number
  total: number
  jawaban: number | null
  diperiksa: boolean
  judulRef: RefObject<HTMLHeadingElement | null>
  onPilih: (opsi: number) => void
}

export function hurufOpsi(i: number): string {
  return String.fromCharCode(65 + i)
}

/**
 * Satu soal saja per layar. Pilihan memakai radio asli di dalam label, jadi
 * anak panah keyboard, pembacaan grup, dan status terpilih ditangani browser;
 * warna tidak pernah jadi satu-satunya penanda benar atau salah — ada ikon dan
 * teks untuk pembaca layar.
 */
export function QuizSoal({ question, nomor, total, jawaban, diperiksa, judulRef, onPilih }: Props) {
  const benar = diperiksa && jawaban === question.answer

  return (
    <section className="quiz-stage" aria-labelledby="quiz-soal">
      <h2 className="quiz-q" id="quiz-soal" ref={judulRef} tabIndex={-1}>
        <Inline text={question.q} />
      </h2>

      <fieldset className="quiz-fieldset">
        <legend className="sr-only">
          Soal {nomor} dari {total}. Pilih satu jawaban, lalu tekan Periksa jawaban
        </legend>

        {question.options.map((opsi, i) => {
          let state: 'selected' | 'correct' | 'wrong' | undefined
          if (diperiksa) {
            if (i === question.answer) state = 'correct'
            else if (i === jawaban) state = 'wrong'
          } else if (i === jawaban) {
            state = 'selected'
          }

          return (
            <label key={i} className="quiz-option" data-state={state}>
              <input
                className="quiz-option__input"
                type="radio"
                name={`soal-${nomor}`}
                value={i}
                checked={jawaban === i}
                disabled={diperiksa}
                onChange={() => onPilih(i)}
              />
              <span className="quiz-option__key" aria-hidden="true">
                {hurufOpsi(i)}
              </span>
              <span className="quiz-option__text">
                <Inline text={opsi} />
              </span>
              {state === 'correct' ? (
                <span className="quiz-option__mark quiz-option__mark--benar">
                  <Icon name="check" size={16} />
                  <span className="sr-only">Jawaban benar</span>
                </span>
              ) : null}
              {state === 'wrong' ? (
                <span className="quiz-option__mark quiz-option__mark--salah">
                  <Icon name="close" size={16} />
                  <span className="sr-only">Jawaban kamu, belum tepat</span>
                </span>
              ) : null}
            </label>
          )
        })}
      </fieldset>

      {diperiksa ? (
        <p
          className={`quiz-explain${benar ? ' quiz-explain--benar' : ' quiz-explain--salah'}`}
          role="status"
        >
          <strong>{benar ? 'Benar. ' : `Belum tepat. Jawaban benar ${hurufOpsi(question.answer)}. `}</strong>
          <Inline text={question.explain} />
        </p>
      ) : null}
    </section>
  )
}
