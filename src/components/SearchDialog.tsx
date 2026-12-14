import { useEffect, useMemo, useRef, useState } from 'react'
import { cari, buatEntri, type Hit } from '../lib/search'
import { useFocusTrap } from '../lib/useFocusTrap'
import type { Bab } from '../content/types'
import { Icon } from './Icon'

type Props = {
  open: boolean
  chapters: Bab[]
  onClose: () => void
  onPilih: (slug: string, sub?: string) => void
}

export function SearchDialog({ open, chapters, onClose, onPilih }: Props) {
  const [kueri, setKueri] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  useFocusTrap(open, panelRef, onClose)

  const entri = useMemo(() => buatEntri(chapters), [chapters])

  const [hasil, setHasil] = useState<Hit[]>([])

  useEffect(() => {
    if (!open) {
      setKueri('')
      setHasil([])
      return
    }
    inputRef.current?.focus()
  }, [open])

  useEffect(() => {
    setHasil(cari(entri, kueri))
  }, [kueri, entri])

  if (!open) return null

  return (
    <div className="dialog" role="dialog" aria-modal="true" aria-label="Cari materi" onClick={onClose}>
      <div className="dialog__panel" ref={panelRef} onClick={(e) => e.stopPropagation()}>
        <div className="search-field">
          <Icon name="search" size={20} />
          <input
            ref={inputRef}
            value={kueri}
            onChange={(e) => setKueri(e.target.value)}
            placeholder="Cari bab, sub-bab, konsep, atau pesan error…"
            aria-label="Kata kunci pencarian"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && hasil[0]) {
                onPilih(hasil[0].slug, hasil[0].subId)
                onClose()
              }
            }}
          />
          <button className="icon-btn" onClick={onClose} aria-label="Tutup pencarian">
            <Icon name="close" />
          </button>
        </div>
        <div className="search-results">
          {kueri.trim().length < 2 ? (
            <p className="search-empty">
              Ketik minimal dua huruf. Coba “ownership”, “borrow”, “trait”, “closure”, “async”,
              atau “serde”.
            </p>
          ) : hasil.length === 0 ? (
            <p className="search-empty">Tidak ada hasil untuk “{kueri}”.</p>
          ) : (
            hasil.map((hit) => (
              <button
                key={`${hit.slug}:${hit.subId ?? 'ringkas'}`}
                className="search-hit"
                onClick={() => {
                  onPilih(hit.slug, hit.subId)
                  onClose()
                }}
              >
                <span className="search-hit__title">
                  Bab {hit.nomorBab} · {hit.tempat}
                </span>
                <span className="search-hit__snippet">{hit.cuplikan}</span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
