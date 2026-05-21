<script setup>
import { computed, onMounted, ref } from 'vue'
import { useMoviesStore } from '@/stores/movies'
import MovieList from '@/components/MovieList.vue'
import MovieForm from '@/components/MovieForm.vue'
import MovieDetails from '@/components/MovieDetails.vue'

const peliculas = useMoviesStore()

const seleccionada = ref(null)
const editando = ref(null)
const enviando = ref(false)
const erroresCampo = ref({})
const errorFormulario = ref(null)

const filtro = ref('todas')
const busqueda = ref('')
const filtroGenero = ref('')
const filtroAnio = ref('')

const formularioAbierto = computed(() => editando.value !== null)
const peliculaEditando = computed(() => (editando.value && editando.value.id ? editando.value : null))

const totalVistas = computed(() => peliculas.lista.filter((m) => m.vista).length)
const totalPendientes = computed(() => peliculas.lista.filter((m) => !m.vista).length)

const generosDisponibles = computed(() => {
  const set = new Set(peliculas.lista.map((m) => m.genero).filter(Boolean))
  return [...set].sort((a, b) => a.localeCompare(b, 'es'))
})

const aniosDisponibles = computed(() => {
  const set = new Set(peliculas.lista.map((m) => m.anio).filter((y) => y != null))
  return [...set].sort((a, b) => b - a)
})

const hayFiltrosActivos = computed(
  () => busqueda.value.trim() !== '' || filtroGenero.value !== '' || filtroAnio.value !== '',
)

const peliculasFiltradas = computed(() => {
  let lista = peliculas.lista

  if (filtro.value === 'vistas') lista = lista.filter((m) => m.vista)
  else if (filtro.value === 'pendientes') lista = lista.filter((m) => !m.vista)

  const term = busqueda.value.trim().toLowerCase()
  if (term) {
    lista = lista.filter((m) => {
      const titulo = (m.titulo ?? '').toLowerCase()
      const director = (m.director ?? '').toLowerCase()
      const actores = Array.isArray(m.actores) ? m.actores : []
      return (
        titulo.includes(term) ||
        director.includes(term) ||
        actores.some((a) => String(a).toLowerCase().includes(term))
      )
    })
  }

  if (filtroGenero.value) {
    lista = lista.filter((m) => m.genero === filtroGenero.value)
  }

  if (filtroAnio.value) {
    const y = Number(filtroAnio.value)
    lista = lista.filter((m) => m.anio === y)
  }

  return lista
})

const etiquetaCta = computed(() => {
  if (filtro.value === 'pendientes') return '+ Añadir a pendientes'
  if (filtro.value === 'vistas') return '+ Añadir vista'
  return '+ Nueva película'
})

const mensajeVacio = computed(() => {
  if (hayFiltrosActivos.value) return 'No hay películas que coincidan con esos filtros.'
  if (filtro.value === 'pendientes') return 'No tienes películas pendientes. Añade alguna que quieras ver.'
  if (filtro.value === 'vistas') return 'Aún no has marcado ninguna película como vista.'
  return 'Aún no hay películas. Añade la primera con + Nueva película.'
})

function limpiarFiltros() {
  busqueda.value = ''
  filtroGenero.value = ''
  filtroAnio.value = ''
}

onMounted(() => peliculas.obtener())

function empezarCrear() {
  editando.value = { vista: filtro.value === 'vistas' }
  seleccionada.value = null
  erroresCampo.value = {}
  errorFormulario.value = null
}

function empezarEditar(pelicula) {
  editando.value = pelicula
  seleccionada.value = null
  erroresCampo.value = {}
  errorFormulario.value = null
}

function cancelar() {
  editando.value = null
  erroresCampo.value = {}
  errorFormulario.value = null
}

async function guardar(payload) {
  enviando.value = true
  erroresCampo.value = {}
  errorFormulario.value = null
  try {
    if (peliculaEditando.value) {
      await peliculas.actualizar(peliculaEditando.value.id, payload)
    } else {
      await peliculas.crear(payload)
    }
    editando.value = null
  } catch (e) {
    if (e.response?.status === 422) {
      erroresCampo.value = e.response.data.errors ?? {}
      errorFormulario.value = e.response.data.message ?? 'Revisa los campos.'
    } else {
      errorFormulario.value = e.response?.data?.message ?? 'Error al guardar.'
    }
  } finally {
    enviando.value = false
  }
}

async function eliminar(pelicula) {
  if (!confirm(`¿Borrar "${pelicula.titulo}"?`)) return
  try {
    await peliculas.eliminar(pelicula.id)
    if (seleccionada.value?.id === pelicula.id) seleccionada.value = null
    if (editando.value?.id === pelicula.id) editando.value = null
  } catch (e) {
    alert(e.response?.data?.message ?? 'No se pudo borrar.')
  }
}
</script>

<template>
  <section class="movies">
    <header class="bar">
      <div>
        <h2>Mis películas</h2>
        <p class="muted">
          {{ peliculas.lista.length }} {{ peliculas.lista.length === 1 ? 'película' : 'películas' }} ·
          {{ totalVistas }} {{ totalVistas === 1 ? 'vista' : 'vistas' }} ·
          {{ totalPendientes }} {{ totalPendientes === 1 ? 'pendiente' : 'pendientes' }}
        </p>
      </div>
      <button v-if="!formularioAbierto" type="button" class="btn-primary" @click="empezarCrear">
        {{ etiquetaCta }}
      </button>
    </header>

    <div class="filter-tabs" role="tablist" aria-label="Filtrar por estado">
      <button
        type="button"
        role="tab"
        :class="{ active: filtro === 'todas' }"
        @click="filtro = 'todas'"
      >
        Todas
        <span class="count">{{ peliculas.lista.length }}</span>
      </button>
      <button
        type="button"
        role="tab"
        :class="{ active: filtro === 'vistas' }"
        @click="filtro = 'vistas'"
      >
        Vistas
        <span class="count">{{ totalVistas }}</span>
      </button>
      <button
        type="button"
        role="tab"
        :class="{ active: filtro === 'pendientes' }"
        @click="filtro = 'pendientes'"
      >
        Pendientes
        <span class="count">{{ totalPendientes }}</span>
      </button>
    </div>

    <div class="search-bar">
      <div class="search-input-wrap">
        <span class="search-icon" aria-hidden="true">🔍</span>
        <input
          v-model="busqueda"
          type="search"
          placeholder="Buscar por título, director o actor…"
          aria-label="Buscar"
        />
      </div>
      <select v-model="filtroGenero" aria-label="Filtrar por género">
        <option value="">Todos los géneros</option>
        <option v-for="g in generosDisponibles" :key="g" :value="g">{{ g }}</option>
      </select>
      <select v-model="filtroAnio" aria-label="Filtrar por año">
        <option value="">Todos los años</option>
        <option v-for="y in aniosDisponibles" :key="y" :value="y">{{ y }}</option>
      </select>
      <button v-if="hayFiltrosActivos" type="button" class="clear-btn" @click="limpiarFiltros">
        Limpiar
      </button>
    </div>

    <p v-if="hayFiltrosActivos" class="muted result-count">
      {{ peliculasFiltradas.length }}
      {{ peliculasFiltradas.length === 1 ? 'resultado' : 'resultados' }}
    </p>

    <p v-if="peliculas.cargando" class="muted">Cargando…</p>
    <p v-if="peliculas.error" class="err">{{ peliculas.error }}</p>

    <div v-if="formularioAbierto" class="active-panel">
      <MovieForm
        :pelicula="peliculaEditando"
        :enviando="enviando"
        :errores="erroresCampo"
        @enviar="guardar"
        @cancelar="cancelar"
      />
      <p v-if="errorFormulario" class="err form-err">{{ errorFormulario }}</p>
    </div>

    <div v-else-if="seleccionada" class="active-panel">
      <MovieDetails
        :pelicula="seleccionada"
        @editar="empezarEditar"
        @eliminar="eliminar"
        @cerrar="seleccionada = null"
      />
    </div>

    <MovieList
      :peliculas="peliculasFiltradas"
      :id-seleccionada="seleccionada?.id ?? null"
      :mensaje-vacio="mensajeVacio"
      @seleccionar="seleccionada = $event"
      @editar="empezarEditar"
      @eliminar="eliminar"
    />
  </section>
</template>

<style scoped>
.movies { max-width: 1280px; margin: 2.5rem auto; padding: 0 1.5rem; }
.bar {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 1rem;
  margin-bottom: 1.25rem;
  flex-wrap: wrap;
}
.bar h2 { margin: 0; }
.bar .muted { margin-top: .25rem; }

.filter-tabs {
  display: inline-flex;
  gap: .25rem;
  padding: .25rem;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: var(--surface-2);
  margin-bottom: 1rem;
}
.filter-tabs button {
  display: inline-flex;
  align-items: center;
  gap: .5rem;
  padding: .45rem 1rem;
  border: 0;
  background: transparent;
  border-radius: 999px;
  cursor: pointer;
  color: var(--text);
  font-weight: 500;
  font-size: .9rem;
  transition: color .15s ease, background .15s ease;
}
.filter-tabs button:hover { color: var(--text-h); background: transparent; }
.filter-tabs button.active {
  background: var(--accent-grad);
  color: var(--accent-fg);
  box-shadow: 0 4px 12px var(--accent-bg);
}
.filter-tabs .count {
  background: rgba(0, 0, 0, .2);
  color: inherit;
  padding: .05rem .45rem;
  border-radius: 999px;
  font-size: .75rem;
  font-weight: 600;
  min-width: 1.5rem;
  text-align: center;
}
.filter-tabs button:not(.active) .count {
  background: var(--surface);
  color: var(--muted);
  border: 1px solid var(--border);
}

.search-bar {
  display: flex;
  gap: .5rem;
  flex-wrap: wrap;
  margin-bottom: .75rem;
}
.search-input-wrap {
  position: relative;
  flex: 1;
  min-width: 240px;
}
.search-input-wrap input {
  padding-left: 2.4rem;
}
.search-icon {
  position: absolute;
  left: .85rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--muted);
  pointer-events: none;
  font-size: .95rem;
}
.search-bar select {
  flex: 0 1 180px;
  min-width: 140px;
}
.clear-btn {
  flex-shrink: 0;
  padding: .55rem 1rem;
}

.result-count { margin: 0 0 1rem; font-size: .9rem; }

.active-panel { margin: 1rem 0 2rem; }
.form-err { margin-top: .75rem; }
</style>
