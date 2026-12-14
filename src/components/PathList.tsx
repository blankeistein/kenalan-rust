import type { Bab } from '../content/types'
import { Icon } from './Icon'
import { Inline } from './Prose'

export function judulPolos(teks: string) {
  return teks.replace(/`/g, '')
}

export function ProgressRing({ persen, size = 64 }: { persen: number; size?: number }) {
  const jari = (size - 8) / 2
  const keliling = 2 * Math.PI * jari
  return (
    <div className="progress-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={jari}
          fill="none"
          stroke="var(--md-outline-variant)"
          strokeWidth="6"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={jari}
          fill="none"
          stroke="var(--md-primary)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={keliling}
          strokeDashoffset={keliling - (keliling * persen) / 100}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <span className="progress-ring__label" style={{ fontSize: 13 }}>
        {persen}%
      </span>
    </div>
  )
}

type PathProps = {
  chapters: Bab[]
  selesai: Record<string, boolean>
  onBuka: (slug: string, sub?: string) => void
}

export function PathList({ chapters, selesai, onBuka }: PathProps) {
  const total = chapters.length
  const selesaiCount = chapters.filter((c) => selesai[c.slug]).length
  const semuaSelesai = selesaiCount === total
  const berikutnya =
    chapters.find((c) => !selesai[c.slug]) ?? chapters[0] ?? chapters[chapters.length - 1]

  return (
    <ol className="path">
      {chapters.map((ch, i) => {
        const selesaiBab = Boolean(selesai[ch.slug])
        const aktif = !selesaiBab && ch.slug === berikutnya?.slug
        const status = selesaiBab ? 'selesai' : aktif ? 'aktif' : 'belum'
        const keterangan = selesaiBab
          ? 'sudah selesai'
          : aktif
            ? 'langkah berikutnya'
            : 'belum dimulai'
        return (
          <li key={ch.slug} className={`path__item path__item--${i % 2 === 0 ? 'kanan' : 'kiri'}`}>
            <button
              type="button"
              className={`path__step path__step--${status}`}
              onClick={() => onBuka(ch.slug)}
              aria-label={`Bab ${ch.number}: ${judulPolos(ch.title)} — ${keterangan}`}
            >
              <span className="path__node">
                {selesaiBab ? <Icon name="check" size={26} /> : ch.number}
              </span>
              <span className="path__info">
                <span className={`path__level path__level--${ch.level.toLowerCase()}`}>
                  {ch.level}
                </span>
                {aktif ? <span className="path__badge">Lanjut di sini</span> : null}
                <span className="path__title">
                  <Inline text={ch.title} />
                </span>
                <span className="path__meta">
                  {ch.jumlahSubBab} sub-bab · {ch.minutes} menit · {ch.quiz.length} soal kuis
                </span>
                {selesaiBab ? (
                  <span className="path__state">
                    <Icon name="check" size={14} /> Selesai
                  </span>
                ) : aktif ? (
                  <span className="path__cta">
                    Buka bab {ch.number} <Icon name="arrowRight" size={16} />
                  </span>
                ) : null}
              </span>
            </button>
          </li>
        )
      })}
      {semuaSelesai ? (
        <li className="path__finish">
          <Icon name="spark" size={18} /> Semua {total} bab sudah selesai. Ulangi kapan saja, atau
          buka ringkasan sintaks untuk mengulang cepat.
        </li>
      ) : null}
    </ol>
  )
}
