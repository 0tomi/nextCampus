import { cookies } from 'next/headers'
import { MapaCorrelativas } from '@/components/mapa/MapaCorrelativas'
import { MapaCorrelativasMobile } from '@/components/mapa/MapaCorrelativasMobile'
import { MapaSidebar } from '@/components/mapa/MapaSidebar'
import { MapaVisualCorrelativas } from '@/components/mapa/MapaVisualCorrelativas'
import { AdminTopbarLink } from '@/components/home/AdminTopbarLink'
import { InstallPWATopbarButton } from '@/components/pwa/InstallPWA'
import { CampusHeaderBrand } from '@/components/shell/CampusHeaderBrand'
import { AppShell } from '@/components/shell/AppShell'
import { Sidebar } from '@/components/shell/Sidebar'
import { AnimateIn } from '@/components/ui/AnimateIn'
import { PREFERENCES_KEY, isYearVisible, readPreferencesFromCookie } from '@/lib/preferences'
import { getCareer } from '@/lib/queries'

type MapaView = 'plan' | 'visual'

const MAPA_VIEWS = {
  plan: { mobileMode: 'plan', mainClassName: undefined, DesktopMap: MapaCorrelativas },
  visual: { mobileMode: 'ruta', mainClassName: 'p-0', DesktopMap: MapaVisualCorrelativas },
} as const

export async function MapaRoutePage({ view }: { view: MapaView }) {
  const cookieStore = await cookies()
  const initialPrefs = readPreferencesFromCookie(
    cookieStore.get(PREFERENCES_KEY)?.value ?? null,
  )
  const career = await getCareer()

  if (!career) return <MapaEmptyState />

  const { mobileMode, mainClassName, DesktopMap } = MAPA_VIEWS[view]
  const visibleYears = career.years.filter((year) => isYearVisible(year.slug, initialPrefs))
  const availableSubjectSlugs = career.years.flatMap((year) =>
    year.subjects.map((subject) => subject.slug),
  )
  const subjectNames = Object.fromEntries(
    career.years.flatMap((year) =>
      year.subjects.map((subject) => [subject.slug, subject.nombre] as const),
    ),
  )

  return (
    <>
      <div className="lg:hidden">
        <MapaCorrelativasMobile
          careerName={career.nombre}
          drawerYears={visibleYears.map((year) => ({
            slug: year.slug,
            nombre: year.nombre,
            subjectsCount: year.subjects.length,
            orden: year.orden,
          }))}
          availableSubjectSlugs={availableSubjectSlugs}
          subjectNames={subjectNames}
          initialMode={mobileMode}
        />
      </div>

      <div className="hidden lg:block">
        <AppShell
          brand={<CampusHeaderBrand />}
          topbar={<MapaTopbar />}
          sidebar={<MapaSidebar />}
          mainClassName={mainClassName}
        >
          <AnimateIn className="space-y-6">
            <DesktopMap
              availableSubjectSlugs={availableSubjectSlugs}
              subjectNames={subjectNames}
            />
          </AnimateIn>
        </AppShell>
      </div>
    </>
  )
}

function MapaTopbar() {
  return (
    <div className="flex items-center gap-2">
      <InstallPWATopbarButton />
      <AdminTopbarLink />
    </div>
  )
}

function MapaEmptyState() {
  return (
    <AppShell
      brand={<CampusHeaderBrand />}
      topbar={<MapaTopbar />}
      sidebar={
        <Sidebar
          eyebrow="CARRERA"
          title="Sin datos"
          secondaryEyebrow="AÑOS ACADÉMICOS"
          items={[]}
          emptyState="Todavía no hay años cargados."
        />
      }
    >
      <div className="max-w-2xl rounded-md bg-surface-1 p-6">
        <h1 className="text-3xl font-black tracking-tight text-white">
          No hay datos cargados todavía.
        </h1>
        <p className="mt-3 text-sm leading-6 text-white/64">
          Cargá los datos de la carrera para poder visualizar el mapa de correlatividades.
        </p>
      </div>
    </AppShell>
  )
}
