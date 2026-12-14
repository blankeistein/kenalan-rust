import { useState, type ReactNode } from 'react'
import type { Block } from '../content/types'
import { CodeBlock } from './CodeBlock'
import { Icon } from './Icon'
import { simpanDraf } from '../lib/draf'

const TAUTAN_EDITOR = `${location.origin}${location.pathname}#/editor`

export function Inline({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).filter((p) => p.length > 0)
  return (
    <>
      {parts.map((part, i) => {
        if (part.length > 2 && part.startsWith('`') && part.endsWith('`')) {
          return <code key={i}>{part.slice(1, -1)}</code>
        }
        if (part.length > 4 && part.startsWith('**') && part.endsWith('**')) {
          return <strong key={i}>{part.slice(2, -2)}</strong>
        }
        return part
      })}
    </>
  )
}

function Callout({ tone, title, text }: { tone: 'info' | 'tip' | 'warn'; title: string; text: string }) {
  const icon = tone === 'warn' ? 'warn' : tone === 'tip' ? 'bulb' : 'info'
  return (
    <aside className={`callout callout--${tone}`}>
      <span className="callout__icon">
        <Icon name={icon} size={20} />
      </span>
      <div>
        <p className="callout__title">
          <Inline text={title} />
        </p>
        <p className="callout__body">
          <Inline text={text} />
        </p>
      </div>
    </aside>
  )
}

function Exercise({ block }: { block: Extract<Block, { kind: 'exercise' }> }) {
  const [open, setOpen] = useState(false)
  return (
    <section className="exercise">
      <header className="exercise__head">
        <Icon name="target" size={18} />
        <h3>{block.title}</h3>
      </header>
      <div className="exercise__body">
        <p>
          <Inline text={block.prompt} />
        </p>
        <div className="exercise__aksi">
          <button className="btn btn--tonal btn--sm" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
            <Icon name={open ? 'close' : 'code'} size={16} />
            {open ? 'Sembunyikan solusi' : 'Lihat solusi'}
          </button>
          {!block.lang || block.lang === 'rust' ? (
            <a
              className="btn btn--tonal btn--sm"
              href={TAUTAN_EDITOR}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Playground"
              title="Buka di tab baru"
              onClick={() => simpanDraf({ kode: block.solution, judul: block.title })}
            >
              <Icon name="terminal" size={16} />
              Playground
            </a>
          ) : null}
        </div>
        {open ? (
          <CodeBlock code={block.solution} lang={block.lang ?? 'rust'} title="Solusi" />
        ) : null}
      </div>
    </section>
  )
}

export function BlockView({ block, onToast }: { block: Block; onToast: (pesan: string) => void }) {
  switch (block.kind) {
    case 'p':
      return (
        <p>
          <Inline text={block.text} />
        </p>
      )
    case 'h':
      return <h3>{block.text}</h3>
    case 'ul':
      return (
        <ul>
          {block.items.map((item, i) => (
            <li key={i}>
              <Inline text={item} />
            </li>
          ))}
        </ul>
      )
    case 'ol':
      return (
        <ol>
          {block.items.map((item, i) => (
            <li key={i}>
              <Inline text={item} />
            </li>
          ))}
        </ol>
      )
    case 'code':
      return (
        <CodeBlock
          code={block.code}
          lang={block.lang}
          title={block.title}
          output={block.output}
          onToast={onToast}
        />
      )
    case 'callout':
      return <Callout tone={block.tone} title={block.title} text={block.text} />
    case 'table':
      return (
        <div
          className="table-wrap"
          role="region"
          aria-label={`Tabel: ${block.head.join(' · ')}`}
          tabIndex={0}
        >
          <table>
            <thead>
              <tr>
                {block.head.map((h, i) => (
                  <th key={i}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, i) => (
                <tr key={i}>
                  {row.map((cell, j) => (
                    <td key={j}>
                      <Inline text={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    case 'exercise':
      return <Exercise block={block} />
    default:
      return null
  }
}

export function Prose({ blocks, onToast }: { blocks: Block[]; onToast: (pesan: string) => void }) {
  return (
    <div className="prose">
      {blocks.map((block, i) => (
        <BlockView key={i} block={block} onToast={onToast} />
      ))}
    </div>
  )
}

export function ProseChildren({ children }: { children: ReactNode }) {
  return <div className="prose">{children}</div>
}
