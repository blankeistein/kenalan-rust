import type { Bab, Block, Section } from '../content/types'
import { jalur } from '../content'

export type Hit = {
  slug: string
  nomorBab: number
  judul: string
  jalur: string
  bab: string
  cuplikan: string
  /** Sub-bab tempat kecocokan ditemukan, dipakai untuk tautan langsung. */
  subId?: string
  subJudul?: string
  nomorSub?: string
  /** Judul sub-bab pemilik cuplikan, atau judul bab untuk kecocokan di luar sub-bab. */
  tempat: string
}

type Entri = {
  chapter: Bab
  section?: Section
  teks: string
}

function teksBlok(block: Block, bagian: string[]) {
  switch (block.kind) {
    case 'p':
    case 'h':
      bagian.push(block.text)
      break
    case 'ul':
    case 'ol':
      bagian.push(...block.items)
      break
    case 'callout':
      bagian.push(block.title, block.text)
      break
    case 'code':
      bagian.push(block.title ?? '', block.code)
      break
    case 'exercise':
      bagian.push(block.title, block.prompt)
      break
    case 'table':
      bagian.push(...block.head, ...block.rows.flat())
      break
  }
}

function kumpulkanTeks(ch: Bab, section?: Section): string {
  const bagian: string[] = section
    ? [section.title]
    : [ch.title, ch.subtitle, ch.summary, ...ch.goals]

  for (const block of section ? section.blocks : []) teksBlok(block, bagian)

  return bagian.join(' \n ')
}

/** Satu entri per sub-bab, plus satu entri ringkasan bab untuk judul dan tujuan. */
export function buatEntri(chapters: Bab[]): Entri[] {
  const entri: Entri[] = []
  for (const chapter of chapters) {
    entri.push({ chapter, teks: kumpulkanTeks(chapter) })
    for (const section of chapter.sections) {
      entri.push({ chapter, section, teks: kumpulkanTeks(chapter, section) })
    }
  }
  return entri
}

export function cari(entri: Entri[], kueri: string): Hit[] {
  const q = kueri.trim().toLowerCase()
  if (q.length < 2) return []

  const hasil: Hit[] = []
  const sudah = new Set<string>()

  for (const { chapter, section, teks } of entri) {
    const posisi = teks.toLowerCase().indexOf(q)
    if (posisi === -1) continue

    const kunci = `${chapter.slug}:${section?.id ?? 'ringkas'}`
    if (sudah.has(kunci)) continue
    sudah.add(kunci)

    const awal = Math.max(0, posisi - 60)
    const cuplikan = teks.slice(awal, posisi + q.length + 90).replace(/\s+/g, ' ').trim()

    hasil.push({
      slug: chapter.slug,
      nomorBab: chapter.number,
      judul: chapter.title,
      jalur: jalur[0]!.nama,
      bab: chapter.title,
      subId: section?.id,
      subJudul: section?.title,
      nomorSub: section?.number,
      tempat: section ? `${section.number} ${section.title}` : chapter.title,
      cuplikan:
        (awal > 0 ? '… ' : '') + cuplikan + (posisi + q.length + 90 < teks.length ? ' …' : ''),
    })
  }

  return hasil.slice(0, 8)
}
