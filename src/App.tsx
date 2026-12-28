import { useCallback, useEffect, useState } from 'react'
import { MoonIcon, SearchIcon, SunIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Kbd } from '@/components/ui/kbd'
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'
import { Toaster, toast } from '@/components/ui/toast'
import { cariBab, jalur, semuaBab } from './content'
import {
  kunciSub,
  subSelesaiBab,
  muatProgress,
  simpanProgress,
  muatTema,
  simpanTema,
  type Progress,
} from './lib/progress'
import { Merek } from './components/Merek'
import { Navigasi } from './components/Navigasi'
import { Home } from './components/Home'
import { LessonPage } from './components/LessonPage'
import { QuizPage } from './components/QuizPage'
import { Cheatsheet } from './components/Cheatsheet'
import { Playground } from './components/Playground'
import { SearchDialog } from './components/SearchDialog'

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

function beriTahu(pesan: string) {
  toast.add({ title: pesan, type: 'success', timeout: 2200 })
}

export default function App() {
  const [route, setRoute] = useState<Route>(() => bacaRute())
  const [progress, setProgress] = useState<Progress>(() => muatProgress())
  const [tema, setTema] = useState(() => muatTema())
  const [cariTerbuka, setCariTerbuka] = useState(false)
  // Halaman kuis dan editor tampil penuh, jadi daftar bab mulai tertutup di sana.
  const [navTerbuka, setNavTerbuka] = useState(true)
  const [navPenuhTerbuka, setNavPenuhTerbuka] = useState(false)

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
    setNavPenuhTerbuka(false)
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

  const buka = useCallback((slug: string, sub?: string) => {
    window.location.hash = sub ? `#/bab/${slug}/${sub}` : `#/bab/${slug}`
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
  const layarPenuh = route.name === 'editor' || route.name === 'kuis'
  const daftarTerbuka = layarPenuh ? navPenuhTerbuka : navTerbuka

  return (
    <Toaster>
      <SidebarProvider
        open={daftarTerbuka}
        onOpenChange={layarPenuh ? setNavPenuhTerbuka : setNavTerbuka}
      >
        <Navigasi
          chapters={jalurRust.chapters}
          aktif={aktifNav}
          subAktif={route.name === 'bab' ? route.sub : undefined}
          selesai={progress.selesai}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex items-center gap-3 px-4 pt-4 pb-3 sm:px-6">
            <SidebarTrigger aria-label="Daftar bab" />
            <div className={daftarTerbuka ? 'md:hidden' : undefined}>
              <Merek />
            </div>
            <div className="ms-auto flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                className="h-10 px-3 text-muted-foreground max-sm:w-[calc(2.5rem+var(--depth))]"
                aria-label="Cari materi"
                onClick={() => setCariTerbuka(true)}
              >
                <SearchIcon className="text-foreground" />
                <span className="max-sm:hidden">Cari materi</span>
                <Kbd className="max-md:hidden pointer-coarse:hidden">Ctrl K</Kbd>
              </Button>
              <Button
                variant="outline"
                size="icon-sm"
                className="h-10 w-[calc(2.5rem+var(--depth))]"
                aria-label={tema === 'light' ? 'Aktifkan tema gelap' : 'Aktifkan tema terang'}
                onClick={() => setTema((t) => (t === 'light' ? 'dark' : 'light'))}
              >
                {tema === 'light' ? <MoonIcon /> : <SunIcon />}
              </Button>
            </div>
          </header>

          <main className="flex flex-1 flex-col">
            {route.name === 'beranda' ? (
              <Home track={jalurRust} progress={progress} />
            ) : null}

            {babAktif ? (
              <LessonPage
                chapter={babAktif}
                sub={route.name === 'bab' ? route.sub : undefined}
                subSelesai={subSelesaiBab(progress, babAktif.slug)}
                selesai={Boolean(progress.selesai[babAktif.slug])}
                skorKuis={progress.kuis[babAktif.slug]}
                onTandai={() => {
                  tandai(babAktif.slug)
                  beriTahu(
                    progress.selesai[babAktif.slug]
                      ? 'Tanda selesai dibatalkan'
                      : 'Bab ditandai selesai',
                  )
                }}
                onTandaiSub={(id) => {
                  tandaiSub(babAktif.slug, id)
                  beriTahu(
                    progress.sub[kunciSub(babAktif.slug, id)]
                      ? 'Tanda sub-bab dibatalkan'
                      : 'Sub-bab ditandai selesai',
                  )
                }}
              />
            ) : null}

            {babKuis ? (
              <QuizPage
                key={babKuis.slug}
                chapter={babKuis}
                skorKuis={progress.kuis[babKuis.slug]}
                onQuiz={(skor) => simpanSkor(babKuis.slug, skor)}
              />
            ) : null}

            {route.name === 'ringkasan' ? <Cheatsheet /> : null}

            {route.name === 'editor' ? <Playground /> : null}
          </main>
        </div>
      </SidebarProvider>

      <SearchDialog
        open={cariTerbuka}
        chapters={semuaBab}
        onOpenChange={setCariTerbuka}
        onPilih={buka}
      />
    </Toaster>
  )
}
