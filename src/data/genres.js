export const GENRES = [
  { value: 'Acción', color: '#ef4444' },
  { value: 'Animación', color: '#06b6d4' },
  { value: 'Aventura', color: '#f59e0b' },
  { value: 'Bélica', color: '#65a30d' },
  { value: 'Biográfica', color: '#0891b2' },
  { value: 'Ciencia ficción', color: '#3b82f6' },
  { value: 'Comedia', color: '#eab308' },
  { value: 'Crimen', color: '#475569' },
  { value: 'Documental', color: '#84cc16' },
  { value: 'Drama', color: '#a855f7' },
  { value: 'Familiar', color: '#22c55e' },
  { value: 'Fantasía', color: '#d946ef' },
  { value: 'Histórica', color: '#b45309' },
  { value: 'Misterio', color: '#7c3aed' },
  { value: 'Musical', color: '#ec4899' },
  { value: 'Romance', color: '#f43f5e' },
  { value: 'Suspense', color: '#0ea5e9' },
  { value: 'Terror', color: '#dc2626' },
  { value: 'Thriller', color: '#64748b' },
  { value: 'Western', color: '#a16207' },
]

const DEFAULT_COLOR = '#94a3b8'

const colorMap = Object.fromEntries(GENRES.map((g) => [g.value, g.color]))

export function colorFor(genre) {
  if (!genre) return DEFAULT_COLOR
  return colorMap[genre] ?? DEFAULT_COLOR
}
