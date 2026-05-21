<script setup>
import { computed, onMounted, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useStatsStore } from '@/stores/stats'
import { colorFor } from '@/data/genres'
import BarChart from '@/components/BarChart.vue'

const stats = useStatsStore()
const { anuales, cargando, error } = storeToRefs(stats)
const anioSeleccionado = ref(null)

const MESES_CORTOS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
const MESES_LARGOS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']

onMounted(async () => {
  await stats.obtenerAnuales()
  anioSeleccionado.value = anuales.value?.anio_seleccionado ?? null
})

async function seleccionarAnio(y) {
  if (y === anioSeleccionado.value || cargando.value) return
  anioSeleccionado.value = y
  await stats.obtenerAnuales(y)
}

const anioMostrado = computed(() => anuales.value?.anio_seleccionado ?? null)
const aniosDisponibles = computed(() => anuales.value?.anios_disponibles ?? [])

const etiquetasGenero = computed(() => anuales.value?.generos_principales?.map((g) => g.genero) ?? [])
const datosGenero = computed(() => anuales.value?.generos_principales?.map((g) => Number(g.total)) ?? [])
const coloresGenero = computed(() => anuales.value?.generos_principales?.map((g) => colorFor(g.genero)) ?? [])

const etiquetasMes = computed(() => MESES_CORTOS)
const datosMes = computed(() => anuales.value?.vistas_por_mes?.map((m) => Number(m.total)) ?? [])

const peliculasVistas = computed(() => anuales.value?.peliculas_vistas ?? [])
const totalEsteAnio = computed(() => peliculasVistas.value.length)

const gruposPorMes = computed(() => {
  const pelis = peliculasVistas.value
  const grupos = []
  for (let i = 1; i <= 12; i++) {
    const items = pelis.filter((m) => m.mes === i)
    if (items.length) grupos.push({ mes: i, nombre: MESES_LARGOS[i - 1], peliculas: items })
  }
  return grupos
})

function formatearDia(iso) {
  if (!iso) return ''
  const datePart = String(iso).substring(0, 10)
  const [y, m, d] = datePart.split('-').map(Number)
  if (!y || !m || !d) return ''
  return new Date(y, m - 1, d).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })
}
</script>

<template>
  <section class="stats">
    <header class="head">
      <h2>Mis estadísticas</h2>
      <p class="muted">Una mirada rápida a tu actividad.</p>
    </header>

    <p v-if="cargando && !anuales" class="muted">Calculando…</p>
    <p v-if="error" class="err">{{ error }}</p>

    <template v-if="anuales">
      <div class="kpis">
        <div class="kpi card">
          <span class="label">Total de películas</span>
          <span class="num">{{ anuales.total_peliculas }}</span>
        </div>
        <div class="kpi card">
          <span class="label">Promedio de valoraciones</span>
          <span class="num">
            {{ anuales.puntuacion_media || '—' }}
            <small>/ 10</small>
          </span>
        </div>
      </div>

      <div class="card">
        <h3>Géneros más frecuentes</h3>
        <BarChart
          v-if="etiquetasGenero.length"
          :labels="etiquetasGenero"
          :data="datosGenero"
          :color="coloresGenero"
        />
        <p v-else class="muted">Aún no hay datos suficientes.</p>

        <ul v-if="etiquetasGenero.length" class="legend">
          <li v-for="(g, i) in etiquetasGenero" :key="g">
            <span class="dot" :style="{ background: coloresGenero[i] }" />
            {{ g }}
            <span class="count">{{ datosGenero[i] }}</span>
          </li>
        </ul>
      </div>

      <div class="card">
        <div class="year-head">
          <h3>Películas vistas por mes</h3>
          <div v-if="aniosDisponibles.length" class="year-tabs" role="tablist">
            <button
              v-for="y in aniosDisponibles"
              :key="y"
              type="button"
              role="tab"
              :class="{ active: y === anioSeleccionado }"
              :disabled="cargando"
              @click="seleccionarAnio(y)"
            >
              {{ y }}
            </button>
          </div>
        </div>

        <p v-if="!aniosDisponibles.length" class="muted empty-msg">
          Aún no has marcado ninguna película como vista. Edita una y añade la fecha.
        </p>

        <div v-else class="year-content" :class="{ refreshing: cargando }">
          <p class="year-summary muted">
            <strong>{{ totalEsteAnio }}</strong>
            {{ totalEsteAnio === 1 ? 'película vista' : 'películas vistas' }} en {{ anioMostrado }}
          </p>

          <BarChart
            :key="`chart-${anioMostrado}`"
            :labels="etiquetasMes"
            :data="datosMes"
            label="Vistas"
            color="#d946ef"
          />

          <div v-if="gruposPorMes.length" :key="`timeline-${anioMostrado}`" class="timeline">
            <div v-for="grupo in gruposPorMes" :key="`${anioMostrado}-${grupo.mes}`" class="month-group">
              <h4 class="month-name">
                {{ grupo.nombre }}
                <span class="month-count">{{ grupo.peliculas.length }}</span>
              </h4>
              <ul class="month-list">
                <li v-for="m in grupo.peliculas" :key="m.id" class="movie-row">
                  <div class="thumb" :class="{ empty: !m.url_caratula }">
                    <img v-if="m.url_caratula" :src="m.url_caratula" :alt="m.titulo" loading="lazy" />
                    <span v-else>🎬</span>
                  </div>
                  <div class="row-info">
                    <strong>{{ m.titulo }}</strong>
                    <div class="row-meta">
                      <span class="day">{{ formatearDia(m.vista_el) }}</span>
                      <span v-if="m.genero" class="genre-pill">
                        <span class="dot small" :style="{ background: colorFor(m.genero) }" />
                        {{ m.genero }}
                      </span>
                    </div>
                  </div>
                </li>
              </ul>
            </div>
          </div>

          <p v-else-if="!cargando" class="muted empty-msg">No hay películas vistas en {{ anioMostrado }}.</p>
        </div>
      </div>
    </template>
  </section>
</template>

<style scoped>
.stats { max-width: 960px; margin: 2.5rem auto; padding: 0 1.5rem; display: grid; gap: 1rem; }
.head { margin-bottom: .25rem; }
.head h2 { margin: 0; }

.kpis {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
}
.kpi { display: grid; gap: .35rem; padding: 1.25rem; }
.kpi .label { color: var(--muted); font-size: .9rem; font-weight: 500; }
.kpi .num {
  font-size: 2.4rem;
  font-weight: 700;
  letter-spacing: -.02em;
  background: var(--accent-grad);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.kpi .num small { font-size: 1rem; color: var(--muted); margin-left: .25rem; -webkit-text-fill-color: var(--muted); }

.legend {
  list-style: none;
  padding: 0;
  margin: 1rem 0 0;
  display: flex;
  flex-wrap: wrap;
  gap: .5rem .75rem;
}
.legend li {
  display: inline-flex;
  align-items: center;
  gap: .4rem;
  font-size: .85rem;
  color: var(--text-h);
  padding: .25rem .65rem;
  border-radius: 999px;
  background: var(--surface-2);
  border: 1px solid var(--border);
}
.legend .dot { width: .65rem; height: .65rem; border-radius: 50%; flex-shrink: 0; }
.legend .count { color: var(--muted); font-weight: 500; margin-left: .15rem; }

.year-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: .75rem;
  margin-bottom: .25rem;
}
.year-head h3 { margin: 0; }
.year-tabs {
  display: inline-flex;
  gap: .25rem;
  padding: .25rem;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: var(--surface-2);
}
.year-tabs button {
  padding: .35rem .9rem;
  border: 0;
  background: transparent;
  border-radius: 999px;
  cursor: pointer;
  color: var(--text);
  font-weight: 500;
  font-size: .9rem;
  transition: color .15s ease, background .15s ease;
}
.year-tabs button:hover { color: var(--text-h); background: transparent; }
.year-tabs button.active {
  background: var(--accent-grad);
  color: var(--accent-fg);
  box-shadow: 0 4px 12px var(--accent-bg);
}
.year-tabs button:disabled { opacity: .6; cursor: not-allowed; }

.year-content { transition: opacity .15s ease; }
.year-content.refreshing { opacity: .55; pointer-events: none; }

.year-summary { margin: .5rem 0 0; font-size: .95rem; }
.year-summary strong { color: var(--text-h); font-weight: 600; }

.empty-msg { margin: .5rem 0; }

.timeline { display: grid; gap: 1.25rem; margin-top: 1.5rem; }
.month-group { display: grid; gap: .55rem; }
.month-name {
  display: flex;
  align-items: center;
  gap: .55rem;
  margin: 0;
  font-size: .85rem;
  text-transform: uppercase;
  letter-spacing: .06em;
  color: var(--muted);
  font-weight: 600;
}
.month-count {
  background: var(--surface-2);
  border: 1px solid var(--border);
  color: var(--text-h);
  padding: .1rem .5rem;
  border-radius: 999px;
  font-size: .75rem;
  letter-spacing: 0;
  text-transform: none;
}
.month-list { list-style: none; padding: 0; margin: 0; display: grid; gap: .5rem; }
.movie-row {
  display: flex;
  gap: .75rem;
  align-items: center;
  padding: .55rem .65rem;
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  transition: border-color .15s ease;
}
.movie-row:hover { border-color: var(--accent-border); }
.thumb {
  width: 36px;
  height: 52px;
  flex-shrink: 0;
  border-radius: 5px;
  overflow: hidden;
  border: 1px solid var(--border);
  background: var(--surface);
  display: grid;
  place-items: center;
  font-size: 1rem;
  color: var(--muted);
}
.thumb.empty {
  background: linear-gradient(135deg, var(--accent-bg), var(--surface));
}
.thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
.row-info { display: grid; gap: .2rem; min-width: 0; }
.row-info strong { color: var(--text-h); font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.row-meta { display: inline-flex; gap: .6rem; align-items: center; flex-wrap: wrap; font-size: .82rem; color: var(--muted); }
.day { color: var(--accent); font-weight: 500; }
.genre-pill { display: inline-flex; align-items: center; gap: .3rem; color: var(--text-h); }
.dot.small { width: .5rem; height: .5rem; border-radius: 50%; flex-shrink: 0; }
</style>
