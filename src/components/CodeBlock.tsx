import { useMemo, useState } from 'react'
import { highlight } from '../lib/highlight'
import { Icon } from './Icon'

type Props = {
  code: string
  lang?: string
  title?: string
  output?: string
  onToast?: (pesan: string) => void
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

export function CodeBlock({ code, lang = 'rust', title, output, onToast }: Props) {
  const [copied, setCopied] = useState(false)
  const html = useMemo(() => highlight(code.trimEnd(), lang), [code, lang])

  async function copy() {
    const berhasil = await tulisKeClipboard(code)
    if (berhasil) {
      setCopied(true)
      onToast?.('Kode disalin ke clipboard')
      window.setTimeout(() => setCopied(false), 1600)
    } else {
      onToast?.('Browser menolak akses clipboard')
    }
  }

  return (
    <figure className="code-block">
      <div className="code-block__head">
        <span className="code-block__dot" />
        <span className="code-block__title">{title ?? labelLang[lang] ?? 'kode'}</span>
        <span className="code-block__lang">{labelLang[lang] ?? lang}</span>
        <button className="code-block__copy" onClick={copy} aria-label="Salin kode">
          <Icon name={copied ? 'check' : 'copy'} size={14} />
          {copied ? 'Tersalin' : 'Salin'}
        </button>
      </div>
      <pre>
        <code className={`hljs language-${lang}`} dangerouslySetInnerHTML={{ __html: html }} />
      </pre>
      {output ? (
        <div className="code-block__output">
          <div className="code-block__output-label">Keluaran</div>
          <pre>
            <code>{output}</code>
          </pre>
        </div>
      ) : null}
    </figure>
  )
}
