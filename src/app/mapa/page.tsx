import type { Metadata } from 'next'
import { MapaRoutePage } from './MapaRoutePage'

export const metadata: Metadata = {
  title: 'Mapa de correlativas | NextCampus',
  description: 'Explorá el avance de materias y correlativas de la carrera.',
}

export default function MapaPage() {
  return <MapaRoutePage view="plan" />
}
