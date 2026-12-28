import { useEffect, useMemo, useState } from 'react'
import { CheckIcon, CopyIcon, FileCodeIcon, TerminalIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  CodeBlock as Bingkai,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockHeader,
  CodeBlockTitle,
} from '@/components/ui/code-block'
import { toast } from '@/components/ui/toast'
import { highlight } from '../lib/highlight'

type Props = {
  code: string
  lang?: string
  title?: string
  output?: string
  className?: string
}

const labelLang: Record<string, string> = {
  rust: 'rust',
  bash: 'shell',
  toml: 'toml',
  json: 'json',
  text: 'teks',
  html: 'html',
  css: 'css',
  javascript: 'javascript',
  jsx: 'jsx',
  php: 'php',
  python: 'python',
}

async function tulisKeClipboard(teks: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(teks)
    return true
  } catch {
    const area = document.createElement('textarea')
    area.value = teks
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    try {
      return document.execCommand('copy')
    } catch {
      return false
    } finally {
      document.body.removeChild(area)
    }
  }
}

export function CodeBlock({ code, lang = 'rust', title, output, className }: Props) {
  const [copied, setCopied] = useState(false)
  const html = useMemo(() => highlight(code.trimEnd(), lang), [code, lang])
  const label = labelLang[lang] ?? lang
  const Ikon = lang === 'bash' ? TerminalIcon : FileCodeIcon

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 1600)
    return () => window.clearTimeout(timer)
  }, [copied])

  async function copy() {
    if (await tulisKeClipboard(code)) {
      setCopied(true)
      toast.add({ title: 'Kode disalin ke clipboard', type: 'success', timeout: 2200 })
    } else {
      toast.add({ title: 'Browser menolak akses clipboard', type: 'error' })
    }
  }

  return (
    <Bingkai role="figure" aria-label={title ?? `Kode ${label}`} className={className}>
      <CodeBlockHeader>
        <CodeBlockTitle>
          <Ikon />
          <span className="truncate">{title ?? label}</span>
        </CodeBlockTitle>
        <CodeBlockActions>
          {title && title.toLowerCase() !== label ? (
            <span className="text-sm font-bold text-muted-foreground max-sm:hidden">{label}</span>
          ) : null}
          <Button variant="outline" size="sm" className="px-3.5" onClick={copy}>
            {copied ? <CheckIcon /> : <CopyIcon />}
            {copied ? 'Tersalin' : 'Salin'}
          </Button>
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent>
        <span className="whitespace-pre" dangerouslySetInnerHTML={{ __html: html }} />
      </CodeBlockContent>
      {output ? (
        <div className="border-t-2 border-border bg-muted">
          <p className="px-(--code-x) pt-3 text-xs font-bold text-muted-foreground">Keluaran</p>
          <CodeBlockContent className="pt-1.5">
            <span className="whitespace-pre">{output}</span>
          </CodeBlockContent>
        </div>
      ) : null}
    </Bingkai>
  )
}
