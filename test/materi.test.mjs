import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const akar = fileURLToPath(new URL('..', import.meta.url))
let server
let bab

before(async () => {
  server = await createServer({
    root: akar,
    server: { middlewareMode: true, ws: false },
    optimizeDeps: { noDiscovery: true },
    appType: 'custom',
    logLevel: 'error',
  })
  // Rujukan [[bab:slug]] yang salah melempar error saat modul ini dimuat.
  bab = (await server.ssrLoadModule('/src/content/index.ts')).semuaBab
})

after(() => server?.close())

test('rujukan antarbab memakai [[bab:slug]] dan semuanya terisi', () => {
  assert.ok(!JSON.stringify(bab).includes('[[bab:'))
})

test('tiap soal punya empat pilihan berbeda dan kunci yang sah', () => {
  const tanya = new Set()
  for (const { slug, quiz } of bab) {
    for (const { q, options, answer } of quiz) {
      assert.equal(new Set(options).size, 4, `${slug}: ${q}`)
      assert.ok(options[answer], `${slug}: ${q}`)
      assert.ok(!tanya.has(q), `soal kembar di ${slug}: ${q}`)
      tanya.add(q)
    }
  }
})

test('jawaban benar tidak bisa ditebak dari panjangnya', () => {
  const soal = bab.flatMap((b) => b.quiz)
  const porsi = (cocok) =>
    soal.filter(({ options, answer }) =>
      options.every((o, i) => i === answer || cocok(options[answer].length, o.length)),
    ).length / soal.length
  // Tebakan acak kena 25%. Di atas 35% panjangnya sudah menjadi petunjuk.
  assert.ok(porsi((benar, lain) => benar > lain) < 0.35, 'terlalu sering jadi pilihan terpanjang')
  assert.ok(porsi((benar, lain) => benar < lain) < 0.35, 'terlalu sering jadi pilihan terpendek')
})

test('nomor latihan berurutan di setiap bab', () => {
  for (const { slug, sections } of bab) {
    const nomor = sections
      .flatMap((s) => s.blocks)
      .filter((b) => b.kind === 'exercise')
      .map((b) => Number(/^Latihan (\d+) /.exec(b.title)?.[1]))
    assert.deepEqual(nomor, nomor.map((_, i) => i + 1), slug)
  }
})
