import { cookies } from 'next/headers'
import Link from 'next/link'
import { Shield } from 'lucide-react'
import { MapaCorrelativas } from '@/components/mapa/MapaCorrelativas'
import { MapaCorrelativasMobile } from '@/components/mapa/MapaCorrelativasMobile'
import { MapaSidebar } from '@/components/mapa/MapaSidebar'
import { MapaVisualCorrelativas } from '@/components/mapa/MapaVisualCorrelativas'
import { InstallPWATopbarButton } from '@/components/pwa/InstallPWA'
import { CampusHeaderBrand } from '@/components/shell/CampusHeaderBrand'
import { DashboardShell } from '@/components/shell/DashboardShell'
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
          initialMode={mobileMode}
        />
      </div>

      <div className="hidden lg:block">
        <DashboardShell
          brand={<CampusHeaderBrand />}
          topbar={<MapaTopbar />}
          sidebar={<MapaSidebar />}
          mainClassName={mainClassName}
        >
          <AnimateIn className="space-y-6">
            <DesktopMap availableSubjectSlugs={availableSubjectSlugs} />
          </AnimateIn>
        </DashboardShell>
      </div>
    </>
  )
}

function MapaTopbar() {
  return (
    <div className="flex items-center gap-2">
      <InstallPWATopbarButton />
      <Link
        href="/admin"
        prefetch={false}
        className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-white/10 bg-transparent px-4 py-2 text-sm font-medium text-white/70 transition-colors hover:bg-white/5 hover:text-white"
      >
        <Shield className="size-4" />
        Admin
      </Link>
    </div>
  )
}

function MapaEmptyState() {
  return (
    <DashboardShell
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
    </DashboardShell>
  )
}
