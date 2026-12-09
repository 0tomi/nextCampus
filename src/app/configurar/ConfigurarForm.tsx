'use client'

import { useReducer, useState, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Check as CheckIcon, ChevronDown } from 'lucide-react'
import { usePreferences } from '@/hooks/usePreferences'
import {
  EMPTY_PREFERENCES,
  getCommissionPreferenceKey,
  type UserPreferences,
} from '@/lib/preferences'
import { getYearColorClasses } from '@/lib/yearColors'
import { cn } from '@/lib/utils'
import { InstallPWASettingsCard } from '@/components/pwa/InstallPWA'
import {
  getSavedPreferencesNotice,
  queuePreferencesNotice,
  type PreferencesNotice,
} from '@/lib/preferences-notice'

type CommissionForConfig = { id: string; slug: string; nombre: string }

type YearForConfig = {
  id: string
  slug: string
  nombre: string
  color?: string | null
  subjects: Array<{
    id: string
    slug: string
    nombre: string
    commissions: CommissionForConfig[]
  }>
}

interface ConfigurarFormProps {
  careerName: string
  years: YearForConfig[]
}

function buildNewDevicePreferences(years: YearForConfig[]): UserPreferences {
  return {
    hiddenYears: years.map((year) => year.slug),
    hiddenSubjects: years.flatMap((year) =>
      year.subjects.map((subject) => subject.slug),
    ),
    hiddenCommissions: [],
  }
}

function navigateHomeWithFreshState() {
  // Recarga completa: el inicio se arma en el servidor con las preferencias recién guardadas.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.assign('/')
}

type CheckBoxTone = 'default' | 'onColor'

const CHECKBOX_TONES: Record<CheckBoxTone, { on: string; off: string }> = {
  default: {
    on: 'border-primary bg-primary text-white',
    off: 'border-white/35 bg-surface-0 text-white',
  },
  // Sobre los degradados de color de cada año: caja sólida y tilde oscuro.
  onColor: {
    on: 'border-white bg-white text-surface-0',
    off: 'border-white/85 bg-black/45 text-surface-0',
  },
}

function CheckBox({
  checked,
  size = 'md',
  tone = 'default',
}: {
  checked: boolean
  size?: 'sm' | 'md'
  tone?: CheckBoxTone
}) {
  return (
    <span
      aria-hidden
      className={cn(
        'flex shrink-0 items-center justify-center rounded-sm border-2 transition-colors duration-150 ease-out',
        size === 'sm' ? 'size-4' : 'size-5',
        checked ? CHECKBOX_TONES[tone].on : CHECKBOX_TONES[tone].off,
      )}
    >
      <CheckIcon
        className={cn(
          size === 'sm' ? 'size-3' : 'size-3.5',
          'transition-[opacity,scale] duration-120 ease-out motion-reduce:transition-none',
          checked ? 'scale-100 opacity-100' : 'scale-[0.9] opacity-0',
        )}
        strokeWidth={3.5}
      />
    </span>
  )
}

type ConfigState = {
  draft: UserPreferences
  expandedSubjects: string[]
}

type ConfigAction =
  | { type: 'toggle-year'; slug: string }
  | { type: 'toggle-subject'; slug: string }
  | { type: 'toggle-commission'; subjectSlug: string; commissionSlug: string }
  | { type: 'toggle-subject-commissions'; subjectSlug: string }

function unique(values: string[]) {
  return Array.from(new Set(values))
}

function createConfigReducer(years: YearForConfig[]) {
  return function configReducer(state: ConfigState, action: ConfigAction): ConfigState {
    switch (action.type) {
      case 'toggle-year': {
        const targetYear = years.find((year) => year.slug === action.slug)
        if (!targetYear) return state

        const isCurrentlyHidden = state.draft.hiddenYears.includes(action.slug)
        const subjectSlugs: string[] = []
        const subjectsWithCommissions: string[] = []

        for (const subject of targetYear.subjects) {
          subjectSlugs.push(subject.slug)

          if (subject.commissions.length > 1) {
            subjectsWithCommissions.push(subject.slug)
          }
        }

        if (isCurrentlyHidden) {
          return {
            draft: {
              ...state.draft,
              hiddenYears: state.draft.hiddenYears.filter((slug) => slug !== action.slug),
              hiddenSubjects: state.draft.hiddenSubjects.filter(
                (slug) => !subjectSlugs.includes(slug),
              ),
            },
            expandedSubjects: unique([...state.expandedSubjects, ...subjectsWithCommissions]),
          }
        }

        return {
          draft: {
            ...state.draft,
            hiddenYears: [...state.draft.hiddenYears, action.slug],
            hiddenSubjects: unique([...state.draft.hiddenSubjects, ...subjectSlugs]),
          },
          expandedSubjects: state.expandedSubjects.filter(
            (slug) => !subjectSlugs.includes(slug),
          ),
        }
      }

      case 'toggle-subject': {
        const parentYear = years.find((year) =>
          year.subjects.some((subject) => subject.slug === action.slug),
        )
        if (!parentYear) return state

        const targetSubject = parentYear.subjects.find((subject) => subject.slug === action.slug)
        const isSubjectCurrentlyHidden = state.draft.hiddenSubjects.includes(action.slug)
        const nextHiddenYears = [...state.draft.hiddenYears]

        if (isSubjectCurrentlyHidden) {
          return {
            draft: {
              ...state.draft,
              hiddenSubjects: state.draft.hiddenSubjects.filter((slug) => slug !== action.slug),
              hiddenYears: nextHiddenYears.filter((slug) => slug !== parentYear.slug),
            },
            expandedSubjects:
              targetSubject && targetSubject.commissions.length > 1
                ? unique([...state.expandedSubjects, action.slug])
                : state.expandedSubjects,
          }
        }

        const nextHiddenSubjects = [...state.draft.hiddenSubjects, action.slug]
        const allSubjectsHidden = parentYear.subjects.every(
          (subject) =>
            subject.slug === action.slug || nextHiddenSubjects.includes(subject.slug),
        )

        if (allSubjectsHidden && !nextHiddenYears.includes(parentYear.slug)) {
          nextHiddenYears.push(parentYear.slug)
        }

        return {
          draft: {
            ...state.draft,
            hiddenSubjects: nextHiddenSubjects,
            hiddenYears: nextHiddenYears,
          },
          expandedSubjects: state.expandedSubjects.filter((slug) => slug !== action.slug),
        }
      }

      case 'toggle-commission': {
        const scopedKey = getCommissionPreferenceKey(action.subjectSlug, action.commissionSlug)
        const isHidden =
          state.draft.hiddenCommissions.includes(scopedKey) ||
          state.draft.hiddenCommissions.includes(action.commissionSlug)

        return {
          ...state,
          draft: {
            ...state.draft,
            hiddenCommissions: isHidden
              ? state.draft.hiddenCommissions.filter(
                  (slug) => slug !== scopedKey && slug !== action.commissionSlug,
                )
              : [...state.draft.hiddenCommissions, scopedKey],
          },
        }
      }

      case 'toggle-subject-commissions': {
        return {
          ...state,
          expandedSubjects: state.expandedSubjects.includes(action.subjectSlug)
            ? state.expandedSubjects.filter((slug) => slug !== action.subjectSlug)
            : [...state.expandedSubjects, action.subjectSlug],
        }
      }

      default:
        return state
    }
  }
}

export function ConfigurarForm(props: ConfigurarFormProps) {
  const { prefs, isHydrated, setPrefs } = usePreferences()

  if (!isHydrated) {
    return <ConfigurarFormSkeleton {...props} />
  }

  return (
    <ConfigurarFormInner
      {...props}
      initialPrefs={prefs ?? buildNewDevicePreferences(props.years)}
      setPrefs={setPrefs}
    />
  )
}

function ConfigurarIntro() {
  return (
    <div className="mb-10 space-y-2">
      <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-white/40">
        Personalización
      </p>
      <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
        Elegí qué ver en tu inicio
      </h1>
      <p className="text-base text-white/55">
        Marcá los años y materias que querés que aparezcan. Esta configuración
        se guarda en este dispositivo.
      </p>
    </div>
  )
}

const FOOTER_SECONDARY_BUTTON =
  'cursor-pointer rounded-md border border-white/10 px-4 py-2.5 text-sm text-white/70 transition-colors duration-150 ease-out hover:bg-white/5 hover:text-white disabled:cursor-not-allowed disabled:opacity-40'

const SAVE_BUTTON =
  'inline-flex min-w-28 cursor-pointer items-center justify-center rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-[background-color,transform] duration-150 ease-out hover:bg-primary-light active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100 motion-reduce:active:scale-100'

function ConfigurarFooter({ careerName, children }: { careerName: string; children: ReactNode }) {
  return (
    <div className="fixed bottom-0 left-0 right-0 border-t border-white/5 bg-surface-0/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 pt-4 pb-[calc(1rem+var(--spacing-safe-bottom))] sm:px-6">
        <p className="hidden text-xs text-white/30 sm:block">{careerName}</p>
        <div className="ml-auto flex items-center gap-2">{children}</div>
      </div>
    </div>
  )
}

function ConfigurarFormInner({
  careerName,
  years,
  initialPrefs,
  setPrefs,
}: ConfigurarFormProps & {
  initialPrefs: UserPreferences
  setPrefs: (p: UserPreferences) => void
}) {
  const router = useRouter()
  const [{ draft, expandedSubjects }, dispatch] = useReducer(
    createConfigReducer(years),
    {
      draft: initialPrefs,
      expandedSubjects: [],
    },
  )
  const [pending, setPending] = useState<PreferencesNotice | null>(null)

  const toggleYear = (slug: string) => dispatch({ type: 'toggle-year', slug })
  const toggleSubject = (slug: string) => dispatch({ type: 'toggle-subject', slug })
  const toggleCommission = (subjectSlug: string, commissionSlug: string) =>
    dispatch({ type: 'toggle-commission', subjectSlug, commissionSlug })
  const toggleSubjectCommissions = (subjectSlug: string) =>
    dispatch({ type: 'toggle-subject-commissions', subjectSlug })

  const applyAndGoHome = (prefs: UserPreferences, notice: PreferencesNotice) => {
    setPending(notice)
    setPrefs(prefs)
    queuePreferencesNotice(notice)
    navigateHomeWithFreshState()
  }

  const onSave = () => applyAndGoHome(draft, getSavedPreferencesNotice(years, draft))
  const onResetAll = () => applyAndGoHome(EMPTY_PREFERENCES, 'reset')
  const onCancel = () => router.push('/')
  const isSaving = pending === 'saved' || pending === 'empty'

  return (
    <>
      <div className="mx-auto max-w-4xl px-4 pb-32 pt-8 sm:px-6">
        <ConfigurarIntro />

        <div className="grid gap-4 lg:grid-cols-2">
          {years.map((year, index) => {
            const colors = getYearColorClasses({ slug: year.slug, color: year.color })
            const yearChecked = !draft.hiddenYears.includes(year.slug)
            const visibleSubjectsCount = year.subjects.filter(
              (s) => !draft.hiddenSubjects.includes(s.slug),
            ).length

            return (
              <div
                key={year.id}
                className="overflow-hidden rounded-md border border-white/5 bg-surface-1"
              >
                <label
                  className={cn(
                    'flex cursor-pointer items-center gap-4 px-5 py-4 transition-opacity duration-150 ease-out hover:opacity-90',
                    colors.progressClassName,
                  )}
                  style={colors.style}
                >
                  <input
                    type="checkbox"
                    className="peer sr-only"
                    checked={yearChecked}
                    onChange={() => toggleYear(year.slug)}
                  />
                  <span className="rounded-sm peer-focus-visible:ring-2 peer-focus-visible:ring-white peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-transparent">
                    <CheckBox checked={yearChecked} tone="onColor" />
                  </span>
                  <div className="flex-1">
                    <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-white/80">
                      Año {index + 1}
                    </p>
                    <div className="mt-0.5 flex items-baseline gap-2">
                      <h3 className="text-base font-bold text-white">{year.nombre}</h3>
                      <span className="text-xs text-white/60">
                        ({visibleSubjectsCount} de {year.subjects.length})
                      </span>
                    </div>
                  </div>
                </label>

                <ul className="flex flex-col">
                  {year.subjects.map((subject, subjectIndex) => {
                    const subjectChecked = !draft.hiddenSubjects.includes(subject.slug)
                    const hasCommissionChoice = subject.commissions.length > 1
                    const commissionsOpen =
                      hasCommissionChoice &&
                      subjectChecked &&
                      expandedSubjects.includes(subject.slug)

                    return (
                      <li
                        key={subject.id}
                        className={cn(
                          subjectIndex !== year.subjects.length - 1 &&
                            'border-b border-white/5',
                        )}
                      >
                        <div className="flex items-center gap-2 px-5 py-3.5 transition-colors duration-150 ease-out hover:bg-white/5">
                          <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
                            <input
                              type="checkbox"
                              className="peer sr-only"
                              checked={subjectChecked}
                              onChange={() => toggleSubject(subject.slug)}
                            />
                            <span className="rounded-sm peer-focus-visible:ring-2 peer-focus-visible:ring-primary peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-surface-0">
                              <CheckBox checked={subjectChecked} />
                            </span>
                            <span className="min-w-0 flex-1 text-[13px] font-medium text-white/70">
                              {subject.nombre}
                            </span>
                          </label>

                          {hasCommissionChoice && subjectChecked && (
                            <button
                              type="button"
                              aria-expanded={commissionsOpen}
                              aria-controls={`commissions-${subject.id}`}
                              onClick={() => toggleSubjectCommissions(subject.slug)}
                              className="relative flex shrink-0 cursor-pointer items-center gap-1 rounded-full border border-white/10 px-2.5 py-1 text-[11px] font-medium text-white/50 transition-colors duration-150 ease-out after:absolute after:-inset-y-2 after:-inset-x-1 after:content-[''] hover:border-white/20 hover:bg-white/5 hover:text-white/80"
                            >
                              Comisiones
                              <ChevronDown
                                className={cn(
                                  'size-3.5 transition-transform duration-200 ease-out motion-reduce:transition-none',
                                  commissionsOpen && 'rotate-180',
                                )}
                                aria-hidden
                              />
                            </button>
                          )}
                        </div>

                        {hasCommissionChoice && (
                          <div
                            id={`commissions-${subject.id}`}
                            inert={!commissionsOpen}
                            className={cn(
                              'grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none',
                              commissionsOpen
                                ? 'grid-rows-[1fr] opacity-100'
                                : 'grid-rows-[0fr] opacity-0',
                            )}
                          >
                            <ul className="flex min-h-0 flex-col overflow-hidden bg-white/[0.02]">
                              {subject.commissions.map((commission) => {
                                const commissionPreferenceKey = getCommissionPreferenceKey(
                                  subject.slug,
                                  commission.slug,
                                )
                                const commissionChecked =
                                  !draft.hiddenCommissions.includes(commissionPreferenceKey) &&
                                  !draft.hiddenCommissions.includes(commission.slug)
                                return (
                                  <li key={commission.id} className="border-t border-white/5">
                                    <label className="flex cursor-pointer items-center gap-3 py-2.5 pl-12 pr-5 transition-colors duration-150 ease-out hover:bg-white/[0.03]">
                                      <input
                                        type="checkbox"
                                        className="peer sr-only"
                                        checked={commissionChecked}
                                        onChange={() =>
                                          toggleCommission(subject.slug, commission.slug)
                                        }
                                      />
                                      <span className="rounded-sm peer-focus-visible:ring-2 peer-focus-visible:ring-primary peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-surface-0">
                                        <CheckBox checked={commissionChecked} size="sm" />
                                      </span>
                                      <span className="min-w-0 flex-1 text-[12px] text-white/55">
                                        Comisión {commission.nombre}
                                      </span>
                                    </label>
                                  </li>
                                )
                              })}
                            </ul>
                          </div>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </div>
            )
          })}
        </div>

        <InstallPWASettingsCard className="mt-10" />
      </div>

      <ConfigurarFooter careerName={careerName}>
        <button
          type="button"
          onClick={onCancel}
          disabled={pending !== null}
          className="cursor-pointer px-3 py-2.5 text-sm text-white/50 transition-colors duration-150 ease-out hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          Cancelar
        </button>
        <button
          type="button"
          onClick={onResetAll}
          disabled={pending !== null}
          className={FOOTER_SECONDARY_BUTTON}
        >
          Mostrar todo
        </button>
        <button
          type="button"
          onClick={onSave}
          disabled={pending !== null}
          aria-busy={isSaving}
          className={SAVE_BUTTON}
        >
          {isSaving ? 'Guardando…' : 'Guardar'}
        </button>
      </ConfigurarFooter>
    </>
  )
}

function ConfigurarFormSkeleton({ careerName, years }: ConfigurarFormProps) {
  return (
    <>
      <div className="mx-auto max-w-4xl px-4 pb-32 pt-8 sm:px-6">
        <ConfigurarIntro />

        <div className="grid gap-4 lg:grid-cols-2">
          {years.map((year, index) => {
            const colors = getYearColorClasses({ slug: year.slug, color: year.color })

            return (
              <div
                key={year.id}
                className="overflow-hidden rounded-md border border-white/5 bg-surface-1"
              >
                <div
                  className={cn('flex items-center gap-4 px-5 py-4', colors.progressClassName)}
                  style={colors.style}
                >
                  <CheckBox checked={false} tone="onColor" />
                  <div className="flex-1">
                    <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-white/80">
                      Año {index + 1}
                    </p>
                    <div className="mt-0.5 flex items-baseline gap-2">
                      <h3 className="text-base font-bold text-white">{year.nombre}</h3>
                      <span className="text-xs text-white/60">
                        (0 de {year.subjects.length})
                      </span>
                    </div>
                  </div>
                </div>

                <ul className="pointer-events-none flex flex-col opacity-40">
                  {year.subjects.map((subject, subjectIndex) => (
                    <li
                      key={subject.id}
                      className={cn(
                        'flex items-center gap-3 px-5 py-3.5',
                        subjectIndex !== year.subjects.length - 1 &&
                          'border-b border-white/5',
                      )}
                    >
                      <CheckBox checked={false} />
                      <span className="min-w-0 flex-1 text-[13px] font-medium text-white/70">
                        {subject.nombre}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>
      </div>

      <ConfigurarFooter careerName={careerName}>
        <Link
          href="/"
          className="cursor-pointer px-3 py-2.5 text-sm text-white/50 transition-colors duration-150 ease-out hover:text-white"
        >
          Cancelar
        </Link>
        <button type="button" disabled className={FOOTER_SECONDARY_BUTTON}>
          Mostrar todo
        </button>
        <button type="button" disabled className={SAVE_BUTTON}>
          Guardar
        </button>
      </ConfigurarFooter>
    </>
  )
}
