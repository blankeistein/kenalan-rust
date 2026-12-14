import { useEffect, useRef, useState } from 'react'
import type { Bab } from '../content/types'
import { babBerikutnya } from '../content'
import { QuizSoal, hurufOpsi } from './Quiz'
import { Icon } from './Icon'
import { Inline } from './Prose'

type Props = {
  chapter: Bab
  skorKuis?: number
  onQuiz: (skor: number) => void
  onBeranda: () => void
}

function pesanSkor(skor: number, total: number): string {
  const rasio = total === 0 ? 0 : skor / total
  if (rasio === 1) return 'Semua benar. Bab ini benar-benar sudah di tanganmu.'
  if (rasio >= 0.7) return 'Sudah kuat. Yang terlewat cuma beberapa detail kecil.'
  if (rasio >= 0.4) return 'Separuh jalan. Baca ulang sub-bab yang masih bingung, lalu ulangi kuisnya.'
  return 'Masih banyak yang kabur. Kembali ke materi, coba lagi — kuisnya bisa diulang kapan saja.'
}

/**
 * Kuis sebagai halaman sendiri (#/kuis/<slug>), bukan tab di dalam materi:
 * satu soal per layar, tombol Sebelumnya dan Periksa/Berikutnya, lalu layar
 * hasil dengan pembahasan tiap soal. Fokus pindah ke judul soal setiap kali
 * soal berganti supaya pembaca layar dan pengguna keyboard tahu posisinya.
 */
export function QuizPage({ chapter, skorKuis, onQuiz, onBeranda }: Props) {
  const soal = chapter.quiz
  const total = soal.length

  const [indeks, setIndeks] = useState(0)
  const [jawaban, setJawaban] = useState<(number | null)[]>(() => soal.map(() => null))
  const [diperiksa, setDiperiksa] = useState<boolean[]>(() => soal.map(() => false))
  const [selesai, setSelesai] = useState(false)
  const [skorAkhir, setSkorAkhir] = useState(0)

  const judulRef = useRef<HTMLHeadingElement>(null)
  const hasilRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    const target = selesai ? hasilRef.current : judulRef.current
    target?.focus()
  }, [indeks, selesai])

  if (total === 0) {
    return (
      <article className="content-inner quiz-page">
        <h1>Kuis belum tersedia</h1>
        <p className="muted">Bab ini belum punya soal. Kembali ke materinya dulu.</p>
        <a className="btn btn--filled" href={`#/bab/${chapter.slug}`}>
          <Icon name="chevronLeft" size={18} /> Kembali ke materi
        </a>
      </article>
    )
  }

  const soalAktif = soal[indeks]!
  const sudahDiperiksa = Boolean(diperiksa[indeks])
  const belumDijawab = jawaban[indeks] === null
  const soalTerakhir = indeks === total - 1
  const progres = Math.round(((indeks + 1) / total) * 100)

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
    setJawaban(soal.map(() => null))
    setDiperiksa(soal.map(() => false))
    setIndeks(0)
    setSkorAkhir(0)
    setSelesai(false)
  }

  const sesudah = babBerikutnya(chapter.slug)

  return (
    <article className="content-inner quiz-page">
      <nav className="breadcrumb" aria-label="Remah roti">
        <button onClick={onBeranda}>Beranda</button>
        <Icon name="chevronRight" size={12} />
        <a href={`#/bab/${chapter.slug}`}>Bab {chapter.number}</a>
        <Icon name="chevronRight" size={12} />
        <span aria-current="page">Kuis</span>
      </nav>

      <header className="lesson-head quiz-head">
        <p className="quiz-head__eyebrow">
          <Icon name="quiz" size={14} /> Kuis bab {chapter.number}
        </p>
        <h1>
          Kuis: <Inline text={chapter.title} />
        </h1>
        <div className="meta-row">
          <span className="chip chip--tonal">{total} soal</span>
          <span className="chip chip--tonal">Satu soal per layar</span>
          {skorKuis !== undefined ? (
            <span className="chip chip--primary">
              <Icon name="target" size={14} /> Skor terbaik {skorKuis}/{total}
            </span>
          ) : null}
        </div>
      </header>

      {selesai ? (
        <section aria-labelledby="hasil-kuis">
          <div className="quiz-result">
            <span className="quiz-result__badge" aria-hidden="true">
              <Icon name={skorAkhir === total ? 'target' : 'bulb'} size={26} />
            </span>
            <div>
              <h2 id="hasil-kuis" ref={hasilRef} tabIndex={-1}>
                Skor kamu {skorAkhir} dari {total}
              </h2>
              <p>{pesanSkor(skorAkhir, total)}</p>
            </div>
          </div>

          <h3 className="quiz-review__judul">Ulang jawabanmu</h3>
          <ol className="quiz-review">
            {soal.map((q, i) => {
              const dipilih = jawaban[i]
              const tepat = dipilih === q.answer
              return (
                <li key={i} className="quiz-review__item" data-tepat={tepat}>
                  <p className="quiz-review__q">
                    <span className="quiz-review__num">{i + 1}</span>
                    <Inline text={q.q} />
                    <span className="sr-only">{tepat ? ' Jawaban kamu benar.' : ' Jawaban kamu belum tepat.'}</span>
                  </p>
                  <p className="quiz-review__a">
                    <Icon name={tepat ? 'check' : 'close'} size={14} />
                    Jawaban kamu: {dipilih === null ? 'belum dijawab' : `${hurufOpsi(dipilih)} · `}
                    {dipilih === null ? null : <Inline text={q.options[dipilih] ?? ''} />}
                    {tepat ? null : (
                      <>
                        {' — '}benar: {hurufOpsi(q.answer)} · <Inline text={q.options[q.answer] ?? ''} />
                      </>
                    )}
                  </p>
                </li>
              )
            })}
          </ol>

          <div className="quiz-navigasi quiz-navigasi--hasil">
            <button className="btn btn--outlined" onClick={ulangi}>
              <Icon name="reset" size={18} /> Ulangi kuis
            </button>
            <a className="btn btn--outlined" href={`#/bab/${chapter.slug}`}>
              <Icon name="book" size={18} /> Kembali ke materi
            </a>
            {sesudah ? (
              <a className="btn btn--filled" href={`#/bab/${sesudah.slug}`}>
                Bab berikutnya <Icon name="arrowRight" size={18} />
              </a>
            ) : null}
          </div>
        </section>
      ) : (
        <>
          <div className="quiz-bar">
            <p className="quiz-bar__label">
              Soal {indeks + 1} dari {total}
            </p>
            <div
              className="linear-progress quiz-bar__track"
              role="progressbar"
              aria-label="Kemajuan kuis"
              aria-valuenow={progres}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuetext={`Soal ${indeks + 1} dari ${total}`}
            >
              <span className="linear-progress__bar" style={{ width: `${progres}%` }} />
            </div>
          </div>

          <QuizSoal
            key={indeks}
            question={soalAktif}
            nomor={indeks + 1}
            total={total}
            jawaban={jawaban[indeks] ?? null}
            diperiksa={sudahDiperiksa}
            judulRef={judulRef}
            onPilih={pilih}
          />

          <div className="quiz-navigasi">
            <button
              className="btn btn--outlined"
              onClick={() => setIndeks(indeks - 1)}
              disabled={indeks === 0}
            >
              <Icon name="chevronLeft" size={18} /> Sebelumnya
            </button>

            <button
              className="btn btn--filled"
              onClick={sudahDiperiksa ? lanjut : periksa}
              disabled={!sudahDiperiksa && belumDijawab}
            >
              {sudahDiperiksa ? (
                <>
                  {soalTerakhir ? 'Lihat hasil' : 'Soal berikutnya'}
                  <Icon name={soalTerakhir ? 'target' : 'chevronRight'} size={18} />
                </>
              ) : (
                <>
                  <Icon name="check" size={18} /> Periksa jawaban
                </>
              )}
            </button>
          </div>
        </>
      )}
    </article>
  )
}
