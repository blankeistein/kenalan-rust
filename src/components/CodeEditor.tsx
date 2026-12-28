import { useLayoutEffect, useRef, type ClipboardEvent, type KeyboardEvent } from 'react'
import { highlight } from '../lib/highlight'

type Props = {
  kode: string
  onUbah: (kode: string) => void
  onJalankan: () => void
}

const SPASI = '    '

/** Baris-baris editor adalah anak langsung dari area yang bisa diedit. */
function blok(akar: HTMLElement): HTMLElement[] {
  return Array.from(akar.children).filter((n): n is HTMLElement => n instanceof HTMLElement)
}

/** Posisi kursor sebagai indeks karakter pada teks kode (baris dipisah "\n"). */
function offset(akar: HTMLElement, simpul: Node, pos: number): number {
  let n = 0
  for (const b of blok(akar)) {
    if (b === simpul) return n + Math.min(pos, (b.textContent ?? '').length)
    if (b.contains(simpul)) {
      const rentang = document.createRange()
      rentang.selectNodeContents(b)
      try {
        rentang.setEnd(simpul, pos)
      } catch {
        return n
      }
      return n + rentang.toString().length
    }
    n += (b.textContent ?? '').length + 1
  }
  return n
}

function pilihan(akar: HTMLElement): [number, number] {
  const sel = window.getSelection()
  const rentang = sel && sel.rangeCount > 0 ? sel.getRangeAt(0) : null
  if (!rentang || !akar.contains(rentang.startContainer)) return [0, 0]
  const awal = offset(akar, rentang.startContainer, rentang.startOffset)
  const akhir = offset(akar, rentang.endContainer, rentang.endOffset)
  return [Math.min(awal, akhir), Math.max(awal, akhir)]
}

/** Letakkan kursor pada indeks karakter tertentu. */
function taruhKursor(akar: HTMLElement, target: number): void {
  const sel = window.getSelection()
  if (!sel) return
  const daftar = blok(akar)
  let n = 0
  for (const b of daftar) {
    const panjang = (b.textContent ?? '').length
    if (target <= n + panjang || b === daftar[daftar.length - 1]) {
      let sisa = Math.max(0, Math.min(target - n, panjang))
      const rentang = document.createRange()
      const pencari = document.createTreeWalker(b, NodeFilter.SHOW_TEXT)
      let simpul = pencari.nextNode()
      while (simpul) {
        const len = simpul.textContent?.length ?? 0
        if (sisa <= len) {
          rentang.setStart(simpul, sisa)
          rentang.collapse(true)
          sel.removeAllRanges()
          sel.addRange(rentang)
          return
        }
        sisa -= len
        simpul = pencari.nextNode()
      }
      rentang.setStart(b, 0)
      rentang.collapse(true)
      sel.removeAllRanges()
      sel.addRange(rentang)
      return
    }
    n += panjang + 1
  }
}

function html(kode: string): string {
  return kode
    .split('\n')
    .map((baris) => `<div class="baris-kode">${highlight(baris, 'rust')}</div>`)
    .join('')
}

export function CodeEditor({ kode, onUbah, onJalankan }: Props) {
  const akar = useRef<HTMLDivElement | null>(null)
  const kursor = useRef<number | null>(null)
  const menyusun = useRef(false)
  const riwayat = useRef<{ mundur: string[]; maju: string[] }>({ mundur: [], maju: [] })

  useLayoutEffect(() => {
    const el = akar.current
    if (!el) return
    if (menyusun.current) return
    const terfokus = document.activeElement === el
    const target = kursor.current
    kursor.current = null
    el.innerHTML = html(kode)
    if (target !== null) {
      el.focus()
      taruhKursor(el, Math.max(0, Math.min(target, kode.length)))
    } else if (terfokus) {
      el.focus()
      taruhKursor(el, kode.length)
    }
  }, [kode])

  /** Ganti teks lewat model, bukan innerHTML, supaya struktur baris tetap rapi. */
  function ubah(baru: string, posisi: number, catat = true) {
    if (catat) {
      riwayat.current.mundur.push(kode)
      if (riwayat.current.mundur.length > 100) riwayat.current.mundur.shift()
      riwayat.current.maju = []
    }
    kursor.current = posisi
    onUbah(baru)
  }

  function sisipkan(teks: string) {
    const el = akar.current
    if (!el) return
    const [awal, akhir] = pilihan(el)
    ubah(kode.slice(0, awal) + teks + kode.slice(akhir), awal + teks.length)
  }

  function padaTombol(e: KeyboardEvent<HTMLDivElement>) {
    const meta = e.metaKey || e.ctrlKey

    if (e.key === 'Enter' && meta) {
      e.preventDefault()
      onJalankan()
      return
    }

    if (meta && (e.key === 'z' || e.key === 'Z')) {
      e.preventDefault()
      const { mundur, maju } = riwayat.current
      if (e.shiftKey) {
        const berikut = maju.pop()
        if (berikut === undefined) return
        mundur.push(kode)
        kursor.current = berikut.length
        onUbah(berikut)
      } else {
        const sebelumnya = mundur.pop()
        if (sebelumnya === undefined) return
        maju.push(kode)
        kursor.current = sebelumnya.length
        onUbah(sebelumnya)
      }
      return
    }

    if (meta && (e.key === 'y' || e.key === 'Y')) {
      e.preventDefault()
      const berikut = riwayat.current.maju.pop()
      if (berikut === undefined) return
      riwayat.current.mundur.push(kode)
      kursor.current = berikut.length
      onUbah(berikut)
      return
    }

    if (e.key === 'Enter') {
      e.preventDefault()
      sisipkan('\n')
      return
    }

    if (e.key === 'Tab' && !e.shiftKey) {
      e.preventDefault()
      sisipkan(SPASI)
    }
  }

  function padaTempel(e: ClipboardEvent<HTMLDivElement>) {
    e.preventDefault()
    sisipkan(e.clipboardData.getData('text/plain'))
  }

  function padaMasukan() {
    const el = akar.current
    if (!el) return
    const teks = blok(el)
      .map((b) => b.textContent ?? '')
      .join('\n')
    const [awal] = pilihan(el)
    riwayat.current.mundur.push(kode)
    if (riwayat.current.mundur.length > 100) riwayat.current.mundur.shift()
    riwayat.current.maju = []
    kursor.current = awal
    onUbah(teks)
  }

  return (
    <div className="flex min-h-56 items-start py-4 font-mono text-sm leading-relaxed font-normal">
      <div
        className="flex-none ps-(--code-x) pe-4 text-end text-muted-foreground tabular-nums select-none"
        aria-hidden="true"
      >
        {kode.split('\n').map((_, i) => (
          <span key={i} className="block">
            {i + 1}
          </span>
        ))}
      </div>
      <div
        ref={akar}
        className="min-h-48 min-w-0 flex-1 [tab-size:4] overflow-x-auto overflow-y-hidden pe-(--code-x) whitespace-pre caret-primary-text outline-none"
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label="Kode Rust"
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        onKeyDown={padaTombol}
        onPaste={padaTempel}
        onInput={padaMasukan}
        onCompositionStart={() => {
          menyusun.current = true
        }}
        onCompositionEnd={() => {
          menyusun.current = false
          padaMasukan()
        }}
      />
    </div>
  )
}
