import { useCallback, useEffect, useRef, useState } from 'react'
import { cariBab, jalur, semuaBab } from './content'
import {
  kunciSub,
  muatProgress,
  simpanProgress,
  muatTema,
  simpanTema,
  type Progress,
} from './lib/progress'
import { Drawer } from './components/Drawer'
import { Home } from './components/Home'
import { LessonPage } from './components/LessonPage'
import { QuizPage } from './components/QuizPage'
import { Cheatsheet } from './components/Cheatsheet'
import { Playground } from './components/Playground'
import { SearchDialog } from './components/SearchDialog'
import { Icon } from './components/Icon'

type Route =
  | { name: 'beranda' }
  | { name: 'bab'; slug: string; sub?: string }
  | { name: 'kuis'; slug: string }
  | { name: 'ringkasan' }
  | { name: 'editor' }

function bacaRute(): Route {
  const hash = window.location.hash.replace(/^#\/?/, '')
  if (hash.startsWith('bab/')) {
    const [slug, sub] = hash.slice(4).split('/')
    if (slug && cariBab(slug)) {
      const bab = cariBab(slug)!
      const seksi = sub ? bab.sections.find((s) => s.id === sub) : undefined
      return { name: 'bab', slug, sub: seksi?.id }
    }
  }
  if (hash.startsWith('kuis/')) {
    const slug = hash.slice(5).split('/')[0]
    if (slug && cariBab(slug)) return { name: 'kuis', slug }
  }
  if (hash === 'ringkasan' || hash.startsWith('ringkasan/')) return { name: 'ringkasan' }
  if (hash === 'editor') return { name: 'editor' }
  return { name: 'beranda' }
}

const jalurRust = jalur[0]!

export default function App() {
  const [route, setRoute] = useState<Route>(() => bacaRute())
  const [progress, setProgress] = useState<Progress>(() => muatProgress())
  const [tema, setTema] = useState(() => muatTema())
  const [drawerTerbuka, setDrawerTerbuka] = useState(false)
  const [cariTerbuka, setCariTerbuka] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [barSembunyi, setBarSembunyi] = useState(false)
  const timerToast = useRef<number | undefined>(undefined)

  useEffect(() => {
    const onScroll = () => {
      // Bar hanya menempel di puncak halaman. Begitu halaman digulir, bar
      // disembunyikan supaya tidak menutupi teks yang lewat di belakangnya.
      setBarSembunyi(window.scrollY > 8)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const onHash = () => setRoute(bacaRute())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    simpanTema(tema)
  }, [tema])

  useEffect(() => {
    simpanProgress(progress)
  }, [progress])

  const kunciHalaman =
    route.name === 'bab' ? route.slug : route.name === 'kuis' ? `kuis-${route.slug}` : route.name

  useEffect(() => {
    // Tautan langsung ke sub-bab (#/bab/<slug>/<sub>) memakai lompatan LessonPage,
    // jadi jangan ditimpa dengan gulir ke atas.
    if (route.name === 'bab' && route.sub) return
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [kunciHalaman])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCariTerbuka(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const tampilkanToast = useCallback((pesan: string) => {
    setToast(pesan)
    window.clearTimeout(timerToast.current)
    timerToast.current = window.setTimeout(() => setToast(null), 2200)
  }, [])

  useEffect(() => () => window.clearTimeout(timerToast.current), [])

  const buka = useCallback((slug: string, sub?: string) => {
    window.location.hash = sub ? `#/bab/${slug}/${sub}` : `#/bab/${slug}`
    setDrawerTerbuka(false)
  }, [])

  const keSub = useCallback((slug: string, sub: string) => {
    window.location.hash = `#/bab/${slug}/${sub}`
  }, [])

  const beranda = useCallback(() => {
    window.location.hash = '#/'
    setDrawerTerbuka(false)
  }, [])

  const ringkasan = useCallback(() => {
    window.location.hash = '#/ringkasan'
    setDrawerTerbuka(false)
  }, [])

  const editor = useCallback(() => {
    window.location.hash = '#/editor'
    setDrawerTerbuka(false)
  }, [])

  const aktifNav =
    route.name === 'editor'
      ? 'editor'
      : route.name === 'bab' || route.name === 'kuis'
        ? route.slug
        : route.name

  const tandai = useCallback((slug: string) => {
    setProgress((p) => ({ ...p, selesai: { ...p.selesai, [slug]: !p.selesai[slug] } }))
  }, [])

  const tandaiSub = useCallback((slug: string, id: string) => {
    setProgress((p) => {
      const kunci = kunciSub(slug, id)
      return { ...p, sub: { ...p.sub, [kunci]: !p.sub[kunci] } }
    })
  }, [])

  const simpanSkor = useCallback((slug: string, skor: number) => {
    setProgress((p) => {
      const lama = p.kuis[slug] ?? -1
      return skor > lama ? { ...p, kuis: { ...p.kuis, [slug]: skor } } : p
    })
  }, [])

  const babAktif = route.name === 'bab' ? cariBab(route.slug) : undefined
  const babKuis = route.name === 'kuis' ? cariBab(route.slug) : undefined
  // Halaman kuis dan editor tampil penuh: tanpa daftar bab yang menetap.
  const tanpaSidebar = route.name === 'editor' || route.name === 'kuis'

  const subSelesai = (slug: string) => {
    const hasil: Record<string, boolean> = {}
    for (const [kunci, nilai] of Object.entries(progress.sub)) {
      if (kunci.startsWith(`${slug}:`)) hasil[kunci.slice(slug.length + 1)] = nilai
    }
    return hasil
  }

  return (
    <>
      <header
        className={`top-bar${barSembunyi ? ' top-bar--sembunyi' : ''}${
          tanpaSidebar ? ' top-bar--tanpa-sidebar' : ''
        }`}
      >
        <button
          className="icon-btn menu-btn"
          onClick={() => setDrawerTerbuka(true)}
          aria-label="Buka menu"
        >
          <Icon name="menu" />
        </button>

        <button className="top-bar__title" onClick={beranda}>
          <span className="brand-mark" aria-hidden="true">
            R
          </span>
          <span>Kenalan Rust</span>
        </button>

        <button className="icon-btn" onClick={() => setCariTerbuka(true)} aria-label="Cari materi">
          <Icon name="search" />
        </button>
        <button
          className="icon-btn"
          onClick={() => setTema((t) => (t === 'light' ? 'dark' : 'light'))}
          aria-label={tema === 'light' ? 'Aktifkan tema gelap' : 'Aktifkan tema terang'}
        >
          <Icon name={tema === 'light' ? 'moon' : 'sun'} />
        </button>
      </header>

      <div className="shell">
        {tanpaSidebar ? null : (
          <Drawer
            chapters={jalurRust.chapters}
            aktif={aktifNav}
            subAktif={route.name === 'bab' ? route.sub : undefined}
            selesai={progress.selesai}
            onPilih={buka}
            onBeranda={beranda}
            onRingkasan={ringkasan}
            onEditor={editor}
          />
        )}

        <main className="content">
          {route.name === 'beranda' ? (
            <Home
              track={jalurRust}
              selesai={progress.selesai}
              onBuka={buka}
              onRingkasan={ringkasan}
              onEditor={editor}
            />
          ) : null}

          {babAktif ? (
            <LessonPage
              chapter={babAktif}
              sub={route.name === 'bab' ? route.sub : undefined}
              subSelesai={subSelesai(babAktif.slug)}
              selesai={Boolean(progress.selesai[babAktif.slug])}
              skorKuis={progress.kuis[babAktif.slug]}
              onTandai={() => {
                tandai(babAktif.slug)
                tampilkanToast(
                  progress.selesai[babAktif.slug] ? 'Tanda selesai dibatalkan' : 'Bab ditandai selesai',
                )
              }}
              onTandaiSub={(id) => {
                tandaiSub(babAktif.slug, id)
                tampilkanToast(
                  subSelesai(babAktif.slug)[id] ? 'Tanda sub-bab dibatalkan' : 'Sub-bab ditandai selesai',
                )
              }}
              onSeksi={(id) => keSub(babAktif.slug, id)}
              onBuka={buka}
              onBeranda={beranda}
              onToast={tampilkanToast}
            />
          ) : null}

          {babKuis ? (
            <QuizPage
              key={babKuis.slug}
              chapter={babKuis}
              skorKuis={progress.kuis[babKuis.slug]}
              onQuiz={(skor) => simpanSkor(babKuis.slug, skor)}
              onBeranda={beranda}
            />
          ) : null}

          {route.name === 'ringkasan' ? <Cheatsheet onBeranda={beranda} /> : null}

          {route.name === 'editor' ? (
            <div className="content-inner content-inner--editor">
              <Playground />
            </div>
          ) : null}
        </main>
      </div>

      {drawerTerbuka ? (
        <>
          <div className="scrim" onClick={() => setDrawerTerbuka(false)} />
          <Drawer
            variant="modal"
            chapters={jalurRust.chapters}
            aktif={aktifNav}
            subAktif={route.name === 'bab' ? route.sub : undefined}
            selesai={progress.selesai}
            onPilih={buka}
            onBeranda={beranda}
            onRingkasan={ringkasan}
            onEditor={editor}
            onTutup={() => setDrawerTerbuka(false)}
          />
        </>
      ) : null}

      <SearchDialog
        open={cariTerbuka}
        chapters={semuaBab}
        onClose={() => setCariTerbuka(false)}
        onPilih={buka}
      />

      {toast ? (
        <div className="snackbar" role="status">
          <Icon name="check" size={18} />
          {toast}
        </div>
      ) : null}
    </>
  )
}
