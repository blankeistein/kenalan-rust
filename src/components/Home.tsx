import { useEffect, useRef, useState } from 'react'
import type { Track } from '../content/types'
import {
  JENJANG,
  babBerikutnyaDiJalur,
  jumlahKode,
  jumlahMenit,
  jumlahSelesai,
  jumlahSoal,
  jumlahSubBab,
} from '../content'
import { Icon } from './Icon'
import { Inline } from './Prose'
import { CodeBlock } from './CodeBlock'
import { PathList, ProgressRing } from './PathList'

type Props = {
  track: Track
  selesai: Record<string, boolean>
  onBuka: (slug: string) => void
  onRingkasan: () => void
  onEditor: () => void
}

const kodeHalo = `fn main() {
    println!("Halo, dunia!");
}`

export function Home({ track, selesai, onBuka, onRingkasan, onEditor }: Props) {
  const aksiRef = useRef<HTMLDivElement>(null)
  const [tampilDock, setTampilDock] = useState(false)

  useEffect(() => {
    const el = aksiRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const pengamat = new IntersectionObserver(([entri]) => {
      setTampilDock(!entri.isIntersecting)
    })
    pengamat.observe(el)
    return () => pengamat.disconnect()
  }, [])

  const totalBab = track.chapters.length
  const selesaiTrack = jumlahSelesai(track, selesai)
  const tuntas = selesaiTrack === totalBab
  const persen = totalBab === 0 ? 0 : Math.round((selesaiTrack / totalBab) * 100)
  const babAktif = babBerikutnyaDiJalur(track, selesai)
  const babPertama = track.chapters[0]!

  const labelUtama = tuntas
    ? 'Ulangi dari bab 1'
    : selesaiTrack === 0
      ? 'Mulai bab 1'
      : `Lanjutkan bab ${babAktif.number}`

  const jam = Math.round(jumlahMenit / 60)

  return (
    <div className="content-inner">
      <section className="hero hero--rust" aria-labelledby="hero-title">
        <div className="hero__copy">
          <p className="hero__eyebrow">
            <Icon name="target" size={14} />
            Belajar Rust · {totalBab} bab · {jumlahKode} contoh kode
          </p>
          <h1 id="hero-title">Rust itu keras. Belajarnya dibuat satu langkah kecil.</h1>
          <p className="hero__lead">
            Jalur bab dari instalasi sampai proyek CLI, dengan kuis dan latihan yang langsung memberi
            tahu di mana kamu keliru. Semua contoh bisa dijalankan di komputer atau langsung di
            editor browser tanpa memasang apa pun.
          </p>
          <div className="hero__actions" ref={aksiRef}>
            <a className="btn btn--filled" href={`#/bab/${babAktif.slug}`}>
              {labelUtama}
              <Icon name="arrowRight" size={18} />
            </a>
            <button className="btn btn--text" onClick={onEditor}>
              <Icon name="code" size={18} /> Buka editor
            </button>
          </div>
        </div>

        <aside className="next-card" aria-label="Langkah berikutnya">
          <p className="next-card__label">
            {tuntas ? 'Materi Rust tuntas' : 'Lanjut · Rust'}
          </p>
          <div className="next-card__head">
            <span className="next-card__num" aria-hidden="true">
              {babAktif.number}
            </span>
            <div className="next-card__copy">
              <h2>
                {tuntas ? 'Semua bab sudah selesai' : <Inline text={babAktif.title} />}
              </h2>
              <p>
                {babAktif.minutes} menit · {babAktif.quiz.length} soal kuis · {babAktif.level}
              </p>
            </div>
          </div>
          <div className="next-card__progress">
            <ProgressRing persen={persen} size={56} />
            <div className="next-card__bar">
              <div
                className="linear-progress"
                role="progressbar"
                aria-label="Progres materi Rust"
                aria-valuenow={persen}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div className="linear-progress__bar" style={{ width: `${persen}%` }} />
              </div>
              <p>
                {selesaiTrack} dari {totalBab} bab selesai
              </p>
            </div>
          </div>
        </aside>
      </section>

      <div className="stat-band">
        <div className="stat">
          <span className="stat__value">{totalBab}</span>
          <span className="stat__label">bab materi</span>
        </div>
        <div className="stat">
          <span className="stat__value">{jumlahSubBab}</span>
          <span className="stat__label">sub-bab</span>
        </div>
        <div className="stat">
          <span className="stat__value">{jumlahKode}</span>
          <span className="stat__label">contoh kode</span>
        </div>
        <div className="stat">
          <span className="stat__value">{jumlahSoal}</span>
          <span className="stat__label">soal kuis</span>
        </div>
        <div className="stat">
          <span className="stat__value">{jam} jam</span>
          <span className="stat__label">total belajar</span>
        </div>
      </div>

      <div className="jenjang-legend" aria-label="Sebaran jenjang materi">
        {JENJANG.map((jenjang) => {
          const jumlah = track.chapters.filter((c) => c.level === jenjang).length
          return (
            <span
              key={jenjang}
              className={`jenjang-legend__item jenjang-legend__item--${jenjang.toLowerCase()}`}
            >
              {jenjang} <strong>{jumlah}</strong> bab
            </span>
          )
        })}
      </div>

      <section className="kenalan" aria-labelledby="kenalan-title">
        <div className="section-head">
          <h2 id="kenalan-title" className="section-title">
            Kenalan Rust <span className="section-title__rule" />
          </h2>
        </div>
        <div className="kenalan__grid">
          <div className="kenalan__teks">
            <p className="section-note">
              Rust adalah bahasa pemrograman sistem buatan Mozilla: kecepatan bahasa seperti C,
              tetapi dengan pemeriksa memori yang menolak banyak bug sebelum programnya jalan.
              Tidak ada garbage collector — memori dibebaskan tepat saat nilainya tidak dipakai lagi.
            </p>
            <ul className="kenalan__alasan">
              <li>
                <strong>Aman tanpa garbage collector.</strong> Aturan ownership dan borrow checker
                menangkap data race serta pointer menggantung saat compile, bukan saat produksi.
              </li>
              <li>
                <strong>Cepat dan hemat.</strong> Tanpa runtime besar; hasil build setara C untuk
                tugas yang sama, cocok untuk CLI, layanan jaringan, dan WebAssembly.
              </li>
              <li>
                <strong>Pesan error yang mengajari.</strong> Compiler menyebut baris, sebabnya, dan
                perbaikan yang disarankan — cara tercepat belajar bahasa ini.
              </li>
              <li>
                <strong>Dipakai di dunia nyata.</strong> Cargo, rustc, Firefox, dan banyak layanan
                produksi memakai Rust. Ilmunya langsung terpakai.
              </li>
            </ul>
            <div className="hero__actions">
              <button className="btn btn--filled" onClick={() => onBuka(babPertama.slug)}>
                Mulai bab 1
                <Icon name="arrowRight" size={18} />
              </button>
              <button className="btn btn--outlined" onClick={onEditor}>
                <Icon name="code" size={18} /> Buka editor
              </button>
            </div>
          </div>
          <CodeBlock title="src/main.rs" output="Halo, dunia!" code={kodeHalo} />
        </div>
      </section>

      <section className="jalur-panel jalur-panel--rust" aria-labelledby="peta-bab">
        <div className="section-head">
          <h2 id="peta-bab" className="section-title">
            Peta bab Rust <span className="section-title__rule" />
          </h2>
          <span className="section-count">
            {selesaiTrack}/{totalBab}
          </span>
        </div>
        <p className="section-note">{track.deskripsi}</p>

        <PathList chapters={track.chapters} selesai={selesai} onBuka={onBuka} />

        <div className="jalur-panel__foot">
          <button className="btn btn--text btn--sm" onClick={onRingkasan}>
            <Icon name="table" size={16} /> Ringkasan sintaks Rust
          </button>
        </div>
      </section>

      <section className="howto" aria-labelledby="howto-title">
        <h2 id="howto-title" className="section-title">
          Cara memakai materi ini <span className="section-title__rule" />
        </h2>
        <ol className="howto__list">
          <li className="howto__item">
            <span className="howto__num" aria-hidden="true">
              1
            </span>
            <h3>Baca, lalu jalankan</h3>
            <p>
              Setiap contoh menyebut nama berkasnya. Salin dengan tombol Salin ke berkas{' '}
              <code>src/main.rs</code> lalu jalankan <code>cargo run</code> — atau tempel langsung di
              editor browser tanpa memasang Rust.
            </p>
          </li>
          <li className="howto__item">
            <span className="howto__num" aria-hidden="true">
              2
            </span>
            <h3>Latihan dulu, solusi kemudian</h3>
            <p>
              Solusi bisa dibuka kapan saja, tetapi mencoba sepuluh menit sendiri lebih efektif
              daripada langsung membaca jawaban.
            </p>
          </li>
          <li className="howto__item">
            <span className="howto__num" aria-hidden="true">
              3
            </span>
            <h3>Kuis memutuskan lanjut atau ulang</h3>
            <p>
              Kalau skor di bawah 70%, baca ulang bagian yang salah sebelum melanjutkan. Materi
              bersifat kumulatif: bab berikutnya memakai isi bab sebelumnya.
            </p>
          </li>
        </ol>
      </section>

      <section className="ref-band ref-band--rust">
        <div>
          <h2>Butuh contekan cepat?</h2>
          <p>
            Ringkasan Rust: sintaks yang sering dipakai, perintah <code>cargo</code>, dan pesan error
            compiler yang paling sering muncul — satu halaman untuk diintip saat menulis kode.
          </p>
        </div>
        <button className="btn btn--on-solid" onClick={onRingkasan}>
          Buka ringkasan <Icon name="arrowRight" size={18} />
        </button>
      </section>

      <div className={`action-dock${tampilDock ? ' action-dock--tampil' : ''}`}>
        <div className="action-dock__text">
          <span className="action-dock__label">
            Rust · langkah {babAktif.number} dari {totalBab}
          </span>
          <strong>
            <Inline text={babAktif.title} />
          </strong>
        </div>
        <button className="btn btn--filled btn--sm" onClick={() => onBuka(babAktif.slug)}>
          {labelUtama}
        </button>
      </div>
    </div>
  )
}
