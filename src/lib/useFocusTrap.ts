import { useEffect, useRef, type RefObject } from 'react'

const PILIH_FOKUS =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

/**
 * Menahan fokus keyboard di dalam panel yang terbuka (drawer modal, dialog cari),
 * menutupnya dengan Escape, dan mengembalikan fokus ke elemen pemicu saat ditutup.
 */
export function useFocusTrap(aktif: boolean, panel: RefObject<HTMLElement | null>, onTutup?: () => void) {
  const tutupRef = useRef(onTutup)
  tutupRef.current = onTutup

  useEffect(() => {
    if (!aktif) return
    const el = panel.current
    const sebelumnya = document.activeElement as HTMLElement | null
    const fokusable = () =>
      Array.from(el?.querySelectorAll<HTMLElement>(PILIH_FOKUS) ?? []).filter(
        (n) => n.offsetParent !== null || n === document.activeElement,
      )

    const awal = fokusable()[0]
    if (awal) awal.focus()

    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault()
        tutupRef.current?.()
        return
      }
      if (e.key !== 'Tab') return
      const daftar = fokusable()
      if (daftar.length === 0) return
      const pertama = daftar[0]
      const terakhir = daftar[daftar.length - 1]
      if (e.shiftKey && document.activeElement === pertama) {
        e.preventDefault()
        terakhir.focus()
      } else if (!e.shiftKey && document.activeElement === terakhir) {
        e.preventDefault()
        pertama.focus()
      }
    }

    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      sebelumnya?.focus?.()
    }
  }, [aktif, panel])
}
