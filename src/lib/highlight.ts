import hljs from 'highlight.js/lib/core'
import rust from 'highlight.js/lib/languages/rust'
import bash from 'highlight.js/lib/languages/bash'
import toml from 'highlight.js/lib/languages/ini'
import json from 'highlight.js/lib/languages/json'
import plaintext from 'highlight.js/lib/languages/plaintext'

hljs.registerLanguage('rust', rust)
hljs.registerLanguage('bash', bash)
hljs.registerLanguage('toml', toml)
hljs.registerLanguage('json', json)
hljs.registerLanguage('text', plaintext)

export function highlight(code: string, lang: string): string {
  const language = hljs.getLanguage(lang) ? lang : 'text'
  return hljs.highlight(code, { language, ignoreIllegals: true }).value
}
