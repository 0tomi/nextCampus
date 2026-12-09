import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { HomeGlobalCalendar } from '@/components/home/HomeGlobalCalendar'
import { HomeSidebar } from '@/components/home/HomeSidebar'
import { HomeTopbarActions } from '@/components/home/HomeTopbarActions'
import { HomeYearsGrid } from '@/components/home/HomeYearsGrid'
import { HomeEmptyState } from '@/components/home/HomeEmptyState'
import { MobileHome } from '@/components/mobile/home/MobileHome'
import { AppShell } from '@/components/shell/AppShell'
import { PreferencesCookieSync } from '@/components/home/PreferencesCookieSync'
import { PreferencesSavedNotice } from '@/components/home/PreferencesSavedNotice'
import { APP_NAME } from '@/lib/brand'
import {
  getCareer,
  getHomeCalendarEvents,
  getLatestApuntes,
  getPeriodos,
  getTiposEvento,
} from '@/lib/queries'
import { todayKeyAR } from '@/lib/utils'
import {
  buildHomeCalendarEvents,
  buildHomeLatestApuntes,
  buildHomeUpcomingEvents,
} from '@/lib/domain/home-page-adapters'
import { PREFERENCES_KEY, readPreferencesFromCookie } from '@/lib/preferences'

export const metadata: Metadata = {
  title: 'Inicio | NextCampus',
  description:
    'Campus académico con calendario, apuntes y práctica por materia.',
}

export default async function HomePage() {
  const cookieStore = await cookies()
  const initialPrefs = readPreferencesFromCookie(
    cookieStore.get(PREFERENCES_KEY)?.value ?? null,
  )

  const [
    career,
    homeCalendarEventsRaw,
    tiposEvento,
    latestApuntesRaw,
    periodos,
  ] = await Promise.all([
    getCareer(),
    getHomeCalendarEvents(),
    getTiposEvento(),
    getLatestApuntes(),
    getPeriodos(),
  ])

  if (!career) return <HomeEmptyState />

  const todayKey = todayKeyAR()
  const upcomingEvents = buildHomeUpcomingEvents(
    homeCalendarEventsRaw,
    initialPrefs,
    todayKey,
  )
  const homeCalendarEvents = buildHomeCalendarEvents(
    homeCalendarEventsRaw,
    initialPrefs,
  )
  const latestApuntes = buildHomeLatestApuntes(latestApuntesRaw, initialPrefs)
  const hasAnyApuntes = latestApuntesRaw.length > 0

  const drawerYears = career.years.map((year) => ({
    slug: year.slug,
    nombre: year.nombre,
    color: year.color,
    subjectsCount: year.subjects.length,
    orden: year.orden,
    subjects: year.subjects.map(({ id, slug, nombre }) => ({ id, slug, nombre })),
  }))

  return (
    <>
      <PreferencesSavedNotice />
      <PreferencesCookieSync hasServerPrefs={initialPrefs !== null} />
      <AppShell
      sidebar={<HomeSidebar initialPrefs={initialPrefs} years={career.years} />}
      topbar={<HomeTopbarActions />}
      navigation={{
        title: APP_NAME,
        subtitle: career.nombre,
        drawerYears,
        careerName: career.nombre,
        initialPrefs,
      }}
    >
      <MobileHome
        desktopCalendar={
          <HomeGlobalCalendar
            initialPrefs={initialPrefs}
            events={homeCalendarEvents}
            periodos={periodos}
          />
        }
        desktopYears={
          <HomeYearsGrid initialPrefs={initialPrefs} years={career.years} />
        }
        career={career}
        initialPrefs={initialPrefs}
        upcomingEvents={upcomingEvents}
        tiposEvento={tiposEvento}
        calendarEvents={homeCalendarEvents}
        latestApuntes={latestApuntes}
        hasAnyNotes={hasAnyApuntes}
        periodos={periodos}
      />
    </AppShell>
    </>
  )
}
