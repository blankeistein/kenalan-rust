import { useRef } from 'react'
import type { Bab } from '../content/types'
import { useFocusTrap } from '../lib/useFocusTrap'
import { Icon } from './Icon'
import { Inline } from './Prose'

type Props = {
  chapters: Bab[]
  aktif: string
  subAktif?: string
  selesai: Record<string, boolean>
  onPilih: (slug: string, sub?: string) => void
  onBeranda: () => void
  onRingkasan: () => void
  onEditor: () => void
  variant?: 'permanen' | 'modal'
  onTutup?: () => void
}

export function Drawer({
  chapters,
  aktif,
  subAktif,
  selesai,
  onPilih,
  onBeranda,
  onRingkasan,
  onEditor,
  variant = 'permanen',
  onTutup,
}: Props) {
  const panelRef = useRef<HTMLElement>(null)
  useFocusTrap(variant === 'modal', panelRef, onTutup)

  return (
    <aside
      ref={panelRef}
      className={variant === 'modal' ? 'drawer--modal' : 'drawer'}
      aria-label="Navigasi materi"
      role={variant === 'modal' ? 'dialog' : undefined}
      aria-modal={variant === 'modal' ? true : undefined}
    >
      <div className="drawer-head">
        <div className="row" style={{ gap: 10 }}>
          <span className="brand-mark">R</span>
          <div>
            <div className="drawer-title">Kenalan Rust</div>
            <div className="brand-sub">
              {chapters.length} bab · {chapters.reduce((n, c) => n + c.jumlahSubBab, 0)} sub-bab
            </div>
          </div>
        </div>
        {variant === 'modal' ? (
          <button className="icon-btn" onClick={onTutup} aria-label="Tutup menu">
            <Icon name="close" />
          </button>
        ) : null}
      </div>

      <nav>
        <button className="nav-item" aria-current={aktif === 'beranda'} onClick={onBeranda}>
          <Icon name="home" size={18} />
          <span className="nav-item__text">Beranda</span>
        </button>

        <div className="drawer-label">Bab</div>
        <ul className="drawer-bab">
          {chapters.map((ch) => {
            const sedangDibuka = aktif === ch.slug
            return (
              <li key={ch.slug}>
                <button
                  className={`nav-item nav-item--sub ${selesai[ch.slug] ? 'nav-item--done' : ''}`}
                  aria-current={sedangDibuka && !subAktif}
                  onClick={() => onPilih(ch.slug)}
                >
                  <span className="nav-item__num">
                    {selesai[ch.slug] ? <Icon name="check" size={13} /> : ch.number}
                  </span>
                  <span className="nav-item__text">
                    <Inline text={ch.title} />
                  </span>
                  <span className="nav-item__level">{ch.level}</span>
                </button>
                {sedangDibuka ? (
                  <ul className="drawer-sub">
                    {ch.sections.map((seksi) => (
                      <li key={seksi.id}>
                        <button
                          className="nav-item nav-item--subbab"
                          aria-current={subAktif === seksi.id}
                          onClick={() => onPilih(ch.slug, seksi.id)}
                        >
                          <span className="nav-item__num">{seksi.number}</span>
                          <span className="nav-item__text">
                            <Inline text={seksi.title} />
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            )
          })}
        </ul>

        <div className="drawer-label">Referensi</div>
        <button className="nav-item" aria-current={aktif === 'editor'} onClick={onEditor}>
          <Icon name="code" size={18} />
          <span className="nav-item__text">Editor kode</span>
        </button>
        <button className="nav-item" aria-current={aktif === 'ringkasan'} onClick={onRingkasan}>
          <Icon name="table" size={18} />
          <span className="nav-item__text">Ringkasan Rust</span>
        </button>
      </nav>
    </aside>
  )
}
