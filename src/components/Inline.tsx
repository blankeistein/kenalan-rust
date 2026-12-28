import { cn } from 'cn'
import { Typography } from '@/components/ui/typography'

/**
 * Teks materi dengan `kode` dan **tebal**. `polos` untuk judul, tombol, dan baris
 * navigasi: kodenya cukup memakai huruf mono, tanpa kotak.
 */
export function Inline({ text, polos = false }: { text: string; polos?: boolean }) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).filter((p) => p.length > 0)
  return (
    <>
      {parts.map((part, i) => {
        if (part.length > 2 && part.startsWith('`') && part.endsWith('`')) {
          const kode = part.slice(1, -1)
          return polos ? (
            <code
              key={i}
              className={cn(
                'font-mono text-[0.95em]',
                kode.length <= 16 ? 'whitespace-nowrap' : 'wrap-anywhere',
              )}
            >
              {kode}
            </code>
          ) : (
            <Typography
              key={i}
              variant="code"
              // Kode panjang boleh patah di mana saja supaya tidak keluar layar ponsel,
              // kecuali di tabel, yang sudah bisa digeser ke samping.
              className="box-decoration-clone wrap-anywhere in-data-[slot=table-cell]:wrap-normal"
            >
              {kode}
            </Typography>
          )
        }
        if (part.length > 4 && part.startsWith('**') && part.endsWith('**')) {
          return (
            <strong key={i} className="font-extrabold">
              {part.slice(2, -2)}
            </strong>
          )
        }
        return part
      })}
    </>
  )
}

/** Judul tanpa backtick, untuk label pembaca layar. */
export function judulPolos(teks: string) {
  return teks.replace(/`/g, '')
}
