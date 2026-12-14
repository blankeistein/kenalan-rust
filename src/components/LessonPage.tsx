import { useEffect } from 'react'
import type { Bab } from '../content/types'
import { babBerikutnya, babSebelumnya } from '../content'
import { Prose, Inline } from './Prose'
import { Icon } from './Icon'

type Props = {
  chapter: Bab
  sub?: string
  subSelesai: Record<string, boolean>
  selesai: boolean
  skorKuis?: number
  onTandai: () => void
  onTandaiSub: (id: string) => void
  onSeksi: (id: string) => void
  onBuka: (slug: string, sub?: string) => void
  onBeranda: () => void
  onToast: (pesan: string) => void
}

export function LessonPage({
  chapter,
  sub,
  subSelesai,
  selesai,
  skorKuis,
  onTandai,
  onTandaiSub,
  onSeksi,
  onBuka,
  onBeranda,
  onToast,
}: Props) {
  const sebelum = babSebelumnya(chapter.slug)
  const sesudah = babBerikutnya(chapter.slug)
  const kuisHref = `#/kuis/${chapter.slug}`

  useEffect(() => {
    if (!sub) return
    const el = document.getElementById(`sub-${sub}`)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [sub, chapter.slug])

  const jumlahSelesai = chapter.sections.filter((s) => subSelesai[s.id]).length

  return (
    <article className="content-inner">
      <nav className="breadcrumb" aria-label="Remah roti">
        <button onClick={onBeranda}>Beranda</button>
        <Icon name="chevronRight" size={12} />
        <span>Bab {chapter.number}</span>
        <Icon name="chevronRight" size={12} />
        <span>{chapter.level}</span>
      </nav>

      <header className="lesson-head">
        <h1>
          <Inline text={chapter.title} />
        </h1>
        <p className="lesson-lead">
          <Inline text={chapter.subtitle} />
        </p>
        <div className="meta-row">
          <span className="chip chip--primary">
            <Icon name="book" size={14} /> Bab {chapter.number}
          </span>
          <span className="chip chip--tonal">{chapter.level}</span>
          <span className="chip chip--tonal">{chapter.minutes} menit</span>
          <span className="chip chip--tonal">{chapter.jumlahSubBab} sub-bab</span>
          <span className="chip chip--tonal">{chapter.jumlahKode} contoh kode</span>
          <a className="chip chip--tonal" href={kuisHref}>
            {chapter.quiz.length} soal kuis
          </a>
          {skorKuis !== undefined ? (
            <span className="chip chip--tertiary">
              <Icon name="target" size={14} /> Skor kuis {skorKuis}/{chapter.quiz.length}
            </span>
          ) : null}
          {selesai ? (
            <span className="chip chip--tertiary">
              <Icon name="check" size={14} /> Selesai
            </span>
          ) : null}
        </div>
      </header>

      <section className="goals">
        <h2>Setelah bab ini kamu bisa</h2>
        <ul>
          {chapter.goals.map((g, i) => (
            <li key={i}>
              <Inline text={g} />
            </li>
          ))}
        </ul>
      </section>

      <nav className="toc" aria-label={`Isi bab ${chapter.number}`}>
        <div className="toc__head">
          <h2>Isi bab</h2>
          <span className="toc__progres">
            {jumlahSelesai}/{chapter.jumlahSubBab} sub-bab selesai
          </span>
        </div>
        <ol className="toc__list">
          {chapter.sections.map((seksi) => (
            <li key={seksi.id}>
              <a
                className={`toc__item${sub === seksi.id ? ' toc__item--aktif' : ''}`}
                href={`#/bab/${chapter.slug}/${seksi.id}`}
                onClick={(e) => {
                  e.preventDefault()
                  onSeksi(seksi.id)
                }}
              >
                <span className="toc__num">{seksi.number}</span>
                <span className="toc__title">
                  <Inline text={seksi.title} />
                </span>
                {subSelesai[seksi.id] ? (
                  <span className="toc__cek" aria-label="Sudah selesai">
                    <Icon name="check" size={16} />
                  </span>
                ) : null}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      {chapter.sections.map((seksi) => (
        <section className="sub-bab" id={`sub-${seksi.id}`} key={seksi.id}>
          <div className="sub-bab__head">
            <h2 className="sub-bab__judul">
              <span className="sub-bab__num">{seksi.number}</span>
              <Inline text={seksi.title} />
            </h2>
            <button
              className={`chip chip--tonal sub-bab__tandai${
                subSelesai[seksi.id] ? ' sub-bab__tandai--selesai' : ''
              }`}
              aria-pressed={Boolean(subSelesai[seksi.id])}
              onClick={() => onTandaiSub(seksi.id)}
            >
              <Icon name="check" size={14} />
              {subSelesai[seksi.id] ? 'Selesai' : 'Tandai'}
            </button>
          </div>
          <Prose blocks={seksi.blocks} onToast={onToast} />
        </section>
      ))}

      <section className="card card--filled quiz-cta" aria-labelledby="kuis-cta-judul">
        <div className="quiz-cta__copy">
          <strong id="kuis-cta-judul">Uji bab ini dengan kuis</strong>
          <p>
            {chapter.quiz.length} soal pilihan ganda, satu soal per layar. Tiap jawaban langsung
            dijelaskan, jadi kamu tahu bagian mana yang perlu dibaca ulang.
            {skorKuis !== undefined
              ? ` Skor terakhirmu ${skorKuis} dari ${chapter.quiz.length}.`
              : ''}
          </p>
        </div>
        <div className="quiz-cta__aksi">
          <a className="btn btn--filled" href={kuisHref}>
            <Icon name="quiz" size={18} /> Mulai kuis
          </a>
          <a
            className="btn btn--outlined"
            href={kuisHref}
            target="_blank"
            rel="noopener noreferrer"
          >
            Buka tab baru<span className="sr-only">: kuis bab {chapter.number}</span>
          </a>
        </div>
      </section>

      <div className="card card--filled" style={{ marginTop: 16 }}>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <div>
            <strong>{selesai ? 'Bab ini sudah ditandai selesai' : 'Sudah paham bab ini?'}</strong>
            <p className="muted" style={{ font: 'var(--md-body-medium)' }}>
              Tandai selesai untuk melacak progres di beranda dan daftar bab.
            </p>
          </div>
          <button
            className={`btn ${selesai ? 'btn--outlined' : 'btn--filled'}`}
            onClick={onTandai}
          >
            <Icon name={selesai ? 'close' : 'check'} size={18} />
            {selesai ? 'Batalkan tanda' : 'Tandai selesai'}
          </button>
        </div>
      </div>

      <nav className="lesson-nav" aria-label="Navigasi bab">
        {sebelum ? (
          <button className="lesson-nav__btn" onClick={() => onBuka(sebelum.slug)}>
            <span className="lesson-nav__label">← Sebelumnya</span>
            <span className="lesson-nav__title">
              <Inline text={sebelum.title} />
            </span>
          </button>
        ) : (
          <span />
        )}
        {sesudah ? (
          <button
            className="lesson-nav__btn lesson-nav__btn--next"
            onClick={() => onBuka(sesudah.slug)}
          >
            <span className="lesson-nav__label">Berikutnya →</span>
            <span className="lesson-nav__title">
              <Inline text={sesudah.title} />
            </span>
          </button>
        ) : (
          <button className="lesson-nav__btn lesson-nav__btn--next" onClick={onBeranda}>
            <span className="lesson-nav__label">Selesai</span>
            <span className="lesson-nav__title">Kembali ke beranda</span>
          </button>
        )}
      </nav>
    </article>
  )
}
