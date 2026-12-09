'use client'

import { createContext, useContext, type ReactNode } from 'react'
import type { SubjectNode } from '@/lib/domain/mapa/types'

/** Nombres reales de las materias (desde la base), indexados por slug. */
const SubjectNamesContext = createContext<Readonly<Record<string, string>>>({})

export function MapaSubjectNamesProvider({
  names,
  children,
}: {
  names?: Readonly<Record<string, string>>
  children: ReactNode
}) {
  return <SubjectNamesContext.Provider value={names ?? {}}>{children}</SubjectNamesContext.Provider>
}

export function resolveSubjectName(subject: Pick<SubjectNode, 'slug' | 'nombre'>, names: Readonly<Record<string, string>>) {
  return names[subject.slug]?.trim() || subject.nombre
}

export function useMapaSubjectNames() {
  return useContext(SubjectNamesContext)
}

/** Prefiere el nombre cargado en la carrera; si no está, usa el del plan. */
export function SubjectName({ subject }: { subject: Pick<SubjectNode, 'slug' | 'nombre'> }) {
  const names = useContext(SubjectNamesContext)
  return <>{resolveSubjectName(subject, names)}</>
}
