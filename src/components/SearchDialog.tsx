import { useMemo, useState } from 'react'
import {
  Command,
  CommandDialog,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import type { Bab } from '../content/types'
import { buatEntri, cari } from '../lib/search'

type Props = {
  open: boolean
  chapters: Bab[]
  onOpenChange: (open: boolean) => void
  onPilih: (slug: string, sub?: string) => void
}

export function SearchDialog({ open, chapters, onOpenChange, onPilih }: Props) {
  const [kueri, setKueri] = useState('')
  const entri = useMemo(() => buatEntri(chapters), [chapters])
  const hasil = useMemo(() => cari(entri, kueri), [entri, kueri])

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      onOpenChangeComplete={(terbuka) => {
        if (!terbuka) setKueri('')
      }}
      title="Cari materi"
      description="Cari bab, sub-bab, konsep, atau pesan error"
      className="max-w-xl"
    >
      {/* Penyaringan sudah dilakukan lib/search, jadi saringan bawaan dimatikan. */}
      <Command label="Cari materi" shouldFilter={false}>
        <CommandInput
          value={kueri}
          onValueChange={setKueri}
          placeholder="Cari bab, konsep, atau pesan error"
        />
        <CommandList>
          {hasil.map((hit) => (
            <CommandItem
              key={`${hit.slug}:${hit.subId ?? 'ringkas'}`}
              value={`${hit.slug}:${hit.subId ?? 'ringkas'}`}
              onSelect={() => {
                onPilih(hit.slug, hit.subId)
                onOpenChange(false)
              }}
            >
              <span className="grid min-w-0 gap-0.5 py-1">
                <span className="leading-snug font-bold">
                  Bab {hit.nomorBab} · {hit.tempat}
                </span>
                <span className="line-clamp-2 text-sm leading-snug text-muted-foreground group-data-[selected=true]/command-item:text-current">
                  {hit.cuplikan}
                </span>
              </span>
            </CommandItem>
          ))}
          {hasil.length === 0 ? (
            <p role="status" className="px-6 py-8 text-center text-balance text-muted-foreground">
              {kueri.trim().length < 2
                ? 'Ketik minimal dua huruf. Coba “ownership”, “borrow”, “trait”, “closure”, “async”, atau “serde”.'
                : `Tidak ada hasil untuk “${kueri}”.`}
            </p>
          ) : null}
        </CommandList>
      </Command>
    </CommandDialog>
  )
}
