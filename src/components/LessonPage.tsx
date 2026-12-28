import { useEffect } from 'react'
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, XIcon } from 'lucide-react'
import { cn } from 'cn'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Item, ItemContent, ItemDescription, ItemTitle } from '@/components/ui/item'
import { Progress, ProgressLabel } from '@/components/ui/progress'
import { Toggle } from '@/components/ui/toggle'
import { Typography } from '@/components/ui/typography'
import type { Bab } from '../content/types'
import { babBerikutnya, babSebelumnya } from '../content'
import { Inline, judulPolos } from './Inline'
import { Prose } from './Prose'
import { Remah } from './Remah'

type Props = {
  chapter: Bab
  sub?: string
  subSelesai: Record<string, boolean>
  selesai: boolean
  skorKuis?: number
  onTandai: () => void
  onTandaiSub: (id: string) => void
}

export function LessonPage({
  chapter,
  sub,
  subSelesai,
  selesai,
  skorKuis,
  onTandai,
  onTandaiSub,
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
    <article className="mx-auto w-full max-w-3xl px-4 pt-2 pb-24 sm:px-6">
      <Remah langkah={[{ nama: `Bab ${chapter.number}` }]} />

      <header className="mt-6">
        <Typography variant="h1">
          <Inline text={chapter.title} polos />
        </Typography>
        <Typography variant="lead" className="mt-3">
          <Inline text={chapter.subtitle} polos />
        </Typography>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <Badge variant="secondary">{chapter.level}</Badge>
          <Badge variant="outline">{chapter.minutes} menit</Badge>
          <Badge variant="outline">{chapter.jumlahKode} contoh kode</Badge>
          {skorKuis !== undefined ? (
            <Badge variant="pop">
              Skor kuis {skorKuis}/{chapter.quiz.length}
            </Badge>
          ) : null}
          {selesai ? (
            <Badge>
              <CheckIcon aria-hidden /> Selesai
            </Badge>
          ) : null}
        </div>
      </header>

      <section className="mt-10" aria-labelledby="tujuan-judul">
        <h2 id="tujuan-judul" className="text-xl font-extrabold">
          Setelah bab ini kamu bisa
        </h2>
        <ul className="mt-4 grid gap-3">
          {chapter.goals.map((g, i) => (
            <li key={i} className="flex gap-3 leading-relaxed">
              <CheckIcon aria-hidden className="mt-0.5 size-5 shrink-0 stroke-[3.5] text-primary-text" />
              <span>
                <Inline text={g} />
              </span>
            </li>
          ))}
        </ul>
      </section>

      <Card className="mt-10 gap-4">
        <CardHeader>
          <CardTitle>
            <h2>Isi bab</h2>
          </CardTitle>
          <Progress value={(jumlahSelesai / chapter.jumlahSubBab) * 100} className="mt-2">
            <ProgressLabel className="text-muted-foreground">
              {jumlahSelesai} dari {chapter.jumlahSubBab} sub-bab selesai
            </ProgressLabel>
          </Progress>
        </CardHeader>
        <CardContent className="px-3">
          <nav aria-label={`Isi bab ${chapter.number}`}>
            <ol className="grid gap-x-2 sm:grid-cols-2">
              {chapter.sections.map((seksi) => (
                <li key={seksi.id}>
                  <Item
                    size="xs"
                    className="h-full flex-nowrap text-base"
                    render={
                      <a
                        href={`#/bab/${chapter.slug}/${seksi.id}`}
                        aria-current={sub === seksi.id ? 'location' : undefined}
                      />
                    }
                  >
                    <span
                      className={cn(
                        'grid h-7 min-w-11 shrink-0 place-items-center rounded-full px-2 text-sm font-extrabold tabular-nums',
                        subSelesai[seksi.id]
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted text-muted-foreground',
                      )}
                    >
                      {subSelesai[seksi.id] ? (
                        <CheckIcon aria-label="Selesai" className="size-4 stroke-[3.5]" />
                      ) : (
                        seksi.number
                      )}
                    </span>
                    <span className="leading-snug font-bold">
                      <Inline text={seksi.title} polos />
                    </span>
                  </Item>
                </li>
              ))}
            </ol>
          </nav>
        </CardContent>
      </Card>

      {chapter.sections.map((seksi) => {
        const ditandai = Boolean(subSelesai[seksi.id])
        return (
          <section className="scroll-mt-6 pt-16" id={`sub-${seksi.id}`} key={seksi.id}>
            <Typography variant="h2" className="mb-6 text-2xl sm:text-3xl">
              <span className="me-2.5 text-primary-text tabular-nums">{seksi.number}</span>
              <Inline text={seksi.title} polos />
            </Typography>
            <Prose blocks={seksi.blocks} />
            <Toggle
              variant="outline"
              size="sm"
              className="mt-8 px-4"
              pressed={ditandai}
              onPressedChange={() => onTandaiSub(seksi.id)}
              aria-label={`Tandai sub-bab ${seksi.number}, ${judulPolos(seksi.title)}, selesai`}
            >
              <CheckIcon />
              {ditandai ? `${seksi.number} selesai` : `Tandai ${seksi.number} selesai`}
            </Toggle>
          </section>
        )
      })}

      <section
        aria-labelledby="kuis-cta-judul"
        className="squish-edge mt-20 flex flex-wrap items-center gap-x-8 gap-y-5 rounded-[calc(var(--radius)*1.35)] bg-pop p-6 text-pop-foreground [--edge:var(--pop-edge)]"
      >
        <div className="min-w-64 flex-1">
          <h2 id="kuis-cta-judul" className="text-2xl font-extrabold">
            Uji bab ini dengan kuis
          </h2>
          <p className="mt-1.5 leading-relaxed text-pretty">
            {chapter.quiz.length} soal pilihan ganda. Tiap jawaban langsung dijelaskan, jadi kamu
            tahu bagian mana yang perlu dibaca ulang.
            {skorKuis !== undefined
              ? ` Skor terbaikmu ${skorKuis} dari ${chapter.quiz.length}.`
              : ''}
          </p>
        </div>
        <a className={cn(buttonVariants({ size: 'lg' }), 'mb-(--depth)')} href={kuisHref}>
          Mulai kuis
        </a>
      </section>

      <Card className="mt-8 flex-row flex-wrap items-center gap-x-8 gap-y-4 px-6">
        <div className="min-w-64 flex-1">
          <h2 className="text-xl leading-tight font-extrabold">
            {selesai ? 'Bab ini sudah ditandai selesai' : 'Sudah paham bab ini?'}
          </h2>
          <p className="mt-1 text-muted-foreground">
            Tandai selesai untuk melacak progres di beranda dan daftar bab.
          </p>
        </div>
        <Button className="mb-(--depth)" variant={selesai ? 'outline' : 'default'} onClick={onTandai}>
          {selesai ? <XIcon /> : <CheckIcon />}
          {selesai ? 'Batalkan tanda' : 'Tandai selesai'}
        </Button>
      </Card>

      <nav className="mt-12 grid gap-5 sm:grid-cols-2" aria-label="Navigasi bab">
        {sebelum ? (
          <Item
            variant="outline"
            className="flex-nowrap"
            render={<a href={`#/bab/${sebelum.slug}`} />}
          >
            <ArrowLeftIcon aria-hidden className="size-5 shrink-0 stroke-[2.75]" />
            <ItemContent>
              <ItemDescription>Sebelumnya</ItemDescription>
              <ItemTitle className="block">
                <Inline text={sebelum.title} polos />
              </ItemTitle>
            </ItemContent>
          </Item>
        ) : null}
        <Item
          variant="outline"
          className="flex-nowrap text-end sm:col-start-2"
          render={<a href={sesudah ? `#/bab/${sesudah.slug}` : '#/'} />}
        >
          <ItemContent className="items-end">
            <ItemDescription>{sesudah ? 'Berikutnya' : 'Selesai'}</ItemDescription>
            <ItemTitle className="block">
              {sesudah ? <Inline text={sesudah.title} polos /> : 'Kembali ke beranda'}
            </ItemTitle>
          </ItemContent>
          <ArrowRightIcon aria-hidden className="size-5 shrink-0 stroke-[2.75]" />
        </Item>
      </nav>
    </article>
  )
}
