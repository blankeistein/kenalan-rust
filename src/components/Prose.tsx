import { CodeIcon, InfoIcon, LightbulbIcon, TargetIcon, TerminalIcon, TriangleAlertIcon } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Typography } from '@/components/ui/typography'
import type { Block } from '../content/types'
import { simpanDraf } from '../lib/draf'
import { CodeBlock } from './CodeBlock'
import { Inline } from './Inline'
import { Tabel } from './Tabel'

const TAUTAN_EDITOR = `${location.origin}${location.pathname}#/editor`

const CATATAN = {
  info: { variant: 'default', Ikon: InfoIcon },
  tip: { variant: 'success', Ikon: LightbulbIcon },
  warn: { variant: 'warning', Ikon: TriangleAlertIcon },
} as const

function Callout({ block }: { block: Extract<Block, { kind: 'callout' }> }) {
  const { variant, Ikon } = CATATAN[block.tone]
  return (
    // Catatan ini bagian dari bacaan, bukan peringatan yang harus langsung diumumkan.
    <Alert variant={variant} role="note">
      <Ikon aria-hidden />
      <AlertTitle>
        <Inline text={block.title} polos />
      </AlertTitle>
      <AlertDescription className="text-[0.9375rem] leading-relaxed">
        <Inline text={block.text} />
      </AlertDescription>
    </Alert>
  )
}

function Exercise({ block }: { block: Extract<Block, { kind: 'exercise' }> }) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <span
            aria-hidden
            className="grid size-10 shrink-0 place-items-center rounded-full bg-pop text-pop-foreground"
          >
            <TargetIcon className="size-5 stroke-[2.75]" />
          </span>
          <CardTitle>
            <h3>
              <Inline text={block.title} polos />
            </h3>
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <p className="leading-relaxed text-pretty">
          <Inline text={block.prompt} />
        </p>
        <Collapsible className="mt-5">
          <div className="flex flex-wrap gap-3 pb-(--depth)">
            <CollapsibleTrigger render={<Button variant="secondary" size="sm" />}>
              <CodeIcon />
              <span className="group-data-panel-open/collapsible-trigger:hidden">Lihat solusi</span>
              <span className="hidden group-data-panel-open/collapsible-trigger:inline">
                Sembunyikan solusi
              </span>
            </CollapsibleTrigger>
            {!block.lang || block.lang === 'rust' ? (
              <a
                className={buttonVariants({ variant: 'outline', size: 'sm' })}
                href={TAUTAN_EDITOR}
                target="_blank"
                rel="noopener noreferrer"
                title="Buka di tab baru"
                onClick={() => simpanDraf({ kode: block.solution, judul: block.title })}
              >
                <TerminalIcon aria-hidden />
                Playground
              </a>
            ) : null}
          </div>
          <CollapsibleContent>
            <CodeBlock code={block.solution} lang={block.lang ?? 'rust'} title="Solusi" />
          </CollapsibleContent>
        </Collapsible>
      </CardContent>
    </Card>
  )
}

function BlockView({ block }: { block: Block }) {
  switch (block.kind) {
    case 'p':
      return (
        <Typography>
          <Inline text={block.text} />
        </Typography>
      )
    case 'h':
      return <Typography variant="h3">{block.text}</Typography>
    case 'ul':
    case 'ol':
      return (
        <Typography variant={block.kind} render={block.kind === 'ul' ? <ul /> : <ol />}>
          {block.items.map((item, i) => (
            <li key={i}>
              <Inline text={item} />
            </li>
          ))}
        </Typography>
      )
    case 'code':
      return (
        <CodeBlock code={block.code} lang={block.lang} title={block.title} output={block.output} />
      )
    case 'callout':
      return <Callout block={block} />
    case 'table':
      return <Tabel head={block.head} rows={block.rows} />
    case 'exercise':
      return <Exercise block={block} />
    default:
      return null
  }
}

export function Prose({ blocks }: { blocks: Block[] }) {
  return (
    <div className="grid grid-cols-1 gap-6 wrap-break-word">
      {blocks.map((block, i) => (
        <BlockView key={i} block={block} />
      ))}
    </div>
  )
}
