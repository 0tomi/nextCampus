import type { Metadata } from 'next'
import { MapaRoutePage } from '../MapaRoutePage'

export const metadata: Metadata = {
  title: 'Mapa visual | NextCampus',
  description: 'Visualizá las materias y correlativas de la carrera.',
}

export default function MapaVisualPage() {
  return <MapaRoutePage view="visual" />
}
