import { CheckIcon, CodeXmlIcon, HouseIcon, TableIcon } from 'lucide-react'
import { cn } from 'cn'
import { Progress } from '@/components/ui/progress'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from '@/components/ui/sidebar'
import type { Bab } from '../content/types'
import { Inline } from './Inline'
import { Merek } from './Merek'

type Props = {
  chapters: Bab[]
  /** Slug bab yang terbuka, atau nama halaman: beranda, ringkasan, editor. */
  aktif: string
  subAktif?: string
  selesai: Record<string, boolean>
}

/** Daftar bab. Menetap di layar lebar; di ponsel jadi laci yang bisa digeser tutup. */
export function Navigasi({ chapters, aktif, subAktif, selesai }: Props) {
  const jumlah = chapters.filter((ch) => selesai[ch.slug]).length

  return (
    <Sidebar label="Navigasi materi">
      <SidebarHeader className="px-5 pt-5">
        <Merek />
      </SidebarHeader>

      <SidebarContent>
        <nav aria-label="Navigasi materi">
          <SidebarGroup>
            <SidebarMenu>
              <Halaman href="#/" aktif={aktif === 'beranda'} Ikon={HouseIcon} nama="Beranda" />
              <Halaman
                href="#/editor"
                aktif={aktif === 'editor'}
                Ikon={CodeXmlIcon}
                nama="Editor kode"
              />
              <Halaman
                href="#/ringkasan"
                aktif={aktif === 'ringkasan'}
                Ikon={TableIcon}
                nama="Ringkasan Rust"
              />
            </SidebarMenu>
          </SidebarGroup>

          <SidebarGroup className="pt-0">
            <SidebarGroupLabel>Bab</SidebarGroupLabel>
            <SidebarMenu>
              {chapters.map((ch) => {
                const terbuka = aktif === ch.slug
                return (
                  <SidebarMenuItem key={ch.slug}>
                    <SidebarMenuButton
                      size="sm"
                      isActive={terbuka && !subAktif}
                      className="h-auto min-h-10 py-1.5"
                      render={<a href={`#/bab/${ch.slug}`} />}
                    >
                      <Nomor selesai={Boolean(selesai[ch.slug])} nomor={ch.number} />
                      <span className="overflow-visible! leading-snug whitespace-normal!">
                        <Inline text={ch.title} polos />
                      </span>
                    </SidebarMenuButton>
                    {terbuka ? (
                      <SidebarMenuSub>
                        {ch.sections.map((seksi) => (
                          <SidebarMenuSubItem key={seksi.id}>
                            <SidebarMenuSubButton
                              size="sm"
                              isActive={subAktif === seksi.id}
                              className="h-auto! min-h-9 py-1.5"
                              href={`#/bab/${ch.slug}/${seksi.id}`}
                            >
                              <span className="overflow-visible! leading-snug whitespace-normal!">
                                <Inline text={seksi.title} polos />
                              </span>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                        ))}
                      </SidebarMenuSub>
                    ) : null}
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroup>
        </nav>
      </SidebarContent>

      <SidebarFooter className="border-t-2 border-border px-5 py-4">
        <p className="text-sm font-bold">
          {jumlah} dari {chapters.length} bab selesai
        </p>
        <Progress value={(jumlah / chapters.length) * 100} aria-label="Progres materi Rust" />
      </SidebarFooter>
    </Sidebar>
  )
}

function Halaman({
  href,
  aktif,
  Ikon,
  nama,
}: {
  href: string
  aktif: boolean
  Ikon: typeof HouseIcon
  nama: string
}) {
  return (
    <SidebarMenuItem>
      <SidebarMenuButton isActive={aktif} render={<a href={href} />}>
        <Ikon />
        <span>{nama}</span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  )
}

function Nomor({ selesai, nomor }: { selesai: boolean; nomor: number }) {
  return (
    <span
      className={cn(
        'grid size-6 shrink-0 place-items-center overflow-visible! rounded-full text-xs font-extrabold tabular-nums',
        selesai ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground',
      )}
    >
      {selesai ? <CheckIcon className="size-4! stroke-[3.5]!" /> : nomor}
      {selesai ? <span className="sr-only">Selesai: bab {nomor}</span> : null}
    </span>
  )
}
