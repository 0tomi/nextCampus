'use client'

import { Sidebar, type SidebarItem } from '@/components/shell/Sidebar'
import { getYearColorClasses } from '@/lib/yearColors'
import { usePreferences } from '@/hooks/usePreferences'
import { isYearVisible, isSubjectVisible, type UserPreferences } from '@/lib/preferences'

interface HomeSidebarProps {
  initialPrefs: UserPreferences | null
  years: Array<{
    id: string
    slug: string
    nombre: string
    color?: string | null
    subjects: Array<{ id: string; slug: string; nombre: string }>
  }>
}

export function HomeSidebar({ initialPrefs, years }: HomeSidebarProps) {
  const { prefs, isHydrated } = usePreferences(initialPrefs)
  const shouldWaitForStoredPrefs = !isHydrated && initialPrefs === null
  const effectivePrefs = isHydrated ? prefs : initialPrefs

  const yearsWithFilteredSubjects = years.reduce<
    Array<(typeof years)[number] & { originalIndex: number }>
  >((acc, year, index) => {
    if (shouldWaitForStoredPrefs || !isYearVisible(year.slug, effectivePrefs)) return acc

    const filteredSubjects = year.subjects.filter((subject) =>
      isSubjectVisible(year.slug, subject.slug, effectivePrefs),
    )

    acc.push({
      ...year,
      subjects: filteredSubjects,
      originalIndex: index,
    })

    return acc
  }, [])

  const totalVisibleSubjects = yearsWithFilteredSubjects.reduce(
    (sum, y) => sum + y.subjects.length,
    0,
  )

  const items: SidebarItem[] = []
  const hasPreferences = effectivePrefs !== null
  const showMySubjects = hasPreferences && totalVisibleSubjects > 0 && totalVisibleSubjects < 10

  if (showMySubjects) {
    items.push({ id: 'header-my-subjects', href: '#', label: 'Mis materias', badge: null, isHeader: true })

    yearsWithFilteredSubjects.forEach((y) => {
      const colors = getYearColorClasses({ slug: y.slug, color: y.color })
      y.subjects.forEach((subject) => {
        items.push({
          id: subject.id,
          href: `/${y.slug}/${subject.slug}`,
          label: subject.nombre,
          // El número del badge es el del año: identifica a qué año pertenece cada materia.
          badge: String(y.originalIndex + 1),
          meta: y.nombre,
          badgeClassName: colors.progressClassName + ' text-white',
          badgeStyle: colors.style,
        })
      })
    })
  }

  // Los años académicos quedan siempre a mano, aunque el inicio esté personalizado.
  items.push({ id: 'header-years', href: '#', label: 'Años académicos', badge: null, isHeader: true })
  years.forEach((y, index) => {
    const colors = getYearColorClasses({ slug: y.slug, color: y.color })
    items.push({
      id: y.id,
      href: `/${y.slug}`,
      label: y.nombre,
      badge: String(index + 1),
      meta: `${y.subjects.length} ${y.subjects.length === 1 ? 'materia' : 'materias'}`,
      badgeClassName: colors.progressClassName + ' text-white',
      badgeStyle: colors.style,
    })
  })

  return (
    <Sidebar items={items} />
  )
}
