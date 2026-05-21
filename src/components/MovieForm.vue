<script setup>
import { computed, reactive, ref, watch, watchEffect, onBeforeUnmount } from 'vue'
import { GENRES } from '@/data/genres'

const props = defineProps({
  pelicula: { type: Object, default: null },
  enviando: { type: Boolean, default: false },
  errores: { type: Object, default: () => ({}) },
})
const emit = defineEmits(['enviar', 'cancelar'])

const vacio = () => ({
  titulo: '',
  director: '',
  actores: [],
  genero: '',
  anio: null,
  puntuacion: null,
  vista: false,
  vista_el: '',
  notas: '',
  caratula: null,
  quitar_caratula: false,
})
const form = reactive(vacio())
const inputArchivo = ref(null)
const urlPrevia = ref(null)
const inputActor = ref('')

function anadirActor() {
  const raw = inputActor.value.trim()
  if (!raw) return
  raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .forEach((nombre) => {
      if (!form.actores.some((a) => a.toLowerCase() === nombre.toLowerCase())) {
        form.actores.push(nombre)
      }
    })
  inputActor.value = ''
}

function teclaActor(e) {
  if (e.key === 'Enter' || e.key === ',') {
    e.preventDefault()
    anadirActor()
  } else if (e.key === 'Backspace' && inputActor.value === '' && form.actores.length) {
    form.actores.pop()
  }
}

function quitarActor(idx) {
  form.actores.splice(idx, 1)
}

const hoy = computed(() => new Date().toISOString().substring(0, 10))

const opcionesGenero = computed(() => {
  const actual = props.pelicula?.genero
  if (actual && !GENRES.find((g) => g.value === actual)) {
    return [{ value: actual, color: '#94a3b8' }, ...GENRES]
  }
  return GENRES
})

watch(
  () => props.pelicula,
  (m) => {
    Object.assign(form, vacio())
    if (m) {
      form.titulo = m.titulo ?? ''
      form.director = m.director ?? ''
      form.actores = Array.isArray(m.actores) ? [...m.actores] : []
      form.genero = m.genero ?? ''
      form.anio = m.anio ?? null
      form.puntuacion = m.puntuacion ?? null
      form.vista = !!m.vista
      form.vista_el = m.vista_el ? String(m.vista_el).substring(0, 10) : ''
      form.notas = m.notas ?? ''
    }
    inputActor.value = ''
    if (inputArchivo.value) inputArchivo.value.value = ''
  },
  { immediate: true },
)

watch(
  () => form.vista,
  (ahora) => {
    if (ahora && !form.vista_el) {
      form.vista_el = hoy.value
    } else if (!ahora) {
      form.vista_el = ''
    }
  },
)

watchEffect((onCleanup) => {
  if (form.caratula instanceof File) {
    const url = URL.createObjectURL(form.caratula)
    urlPrevia.value = url
    onCleanup(() => URL.revokeObjectURL(url))
  } else if (form.quitar_caratula) {
    urlPrevia.value = null
  } else {
    urlPrevia.value = props.pelicula?.url_caratula ?? null
  }
})

onBeforeUnmount(() => {
  if (urlPrevia.value?.startsWith('blob:')) URL.revokeObjectURL(urlPrevia.value)
})

function alCambiarArchivo(e) {
  const archivo = e.target.files?.[0]
  if (archivo) {
    form.caratula = archivo
    form.quitar_caratula = false
  }
}

function quitarCaratula() {
  form.caratula = null
  form.quitar_caratula = true
  if (inputArchivo.value) inputArchivo.value.value = ''
}

function enviar() {
  anadirActor()
  emit('enviar', { ...form, actores: [...form.actores] })
}
</script>

<template>
  <form class="form card" @submit.prevent="enviar">
    <h3>{{ pelicula ? 'Editar película' : 'Nueva película' }}</h3>

    <label>
      Título
      <input v-model="form.titulo" required maxlength="255" placeholder="El padrino" />
      <small v-if="errores.titulo" class="err-line">{{ errores.titulo[0] }}</small>
    </label>

    <div class="row">
      <label>
        Director
        <input v-model="form.director" maxlength="255" placeholder="F. F. Coppola" />
        <small v-if="errores.director" class="err-line">{{ errores.director[0] }}</small>
      </label>
      <label>
        Género
        <div class="select-wrap" :style="{ '--c': opcionesGenero.find((g) => g.value === form.genero)?.color || 'transparent' }">
          <span v-if="form.genero" class="select-dot" />
          <select v-model="form.genero">
            <option value="">— Sin género —</option>
            <option v-for="g in opcionesGenero" :key="g.value" :value="g.value">
              {{ g.value }}
            </option>
          </select>
        </div>
        <small v-if="errores.genero" class="err-line">{{ errores.genero[0] }}</small>
      </label>
    </div>

    <div class="actors-field">
      <span class="actors-label">Actores</span>
      <div class="tag-input" :class="{ 'has-tags': form.actores.length }">
        <span v-for="(a, i) in form.actores" :key="`${a}-${i}`" class="tag">
          {{ a }}
          <button
            type="button"
            class="tag-x"
            :aria-label="`Quitar ${a}`"
            @click="quitarActor(i)"
          >×</button>
        </span>
        <input
          v-model="inputActor"
          type="text"
          :placeholder="form.actores.length ? '' : 'Tom Hanks, Meg Ryan…'"
          @keydown="teclaActor"
          @blur="anadirActor"
        />
      </div>
      <small class="hint">Pulsa Enter o coma para añadir cada actor.</small>
      <small v-if="errores.actores" class="err-line">{{ errores.actores[0] }}</small>
    </div>

    <div class="row">
      <label>
        Año
        <input v-model.number="form.anio" type="number" min="1888" max="2100" placeholder="1972" />
        <small v-if="errores.anio" class="err-line">{{ errores.anio[0] }}</small>
      </label>
      <label v-if="form.vista">
        Nota (0-10)
        <input v-model.number="form.puntuacion" type="number" min="0" max="10" step="0.1" placeholder="8.5" />
        <small v-if="errores.puntuacion" class="err-line">{{ errores.puntuacion[0] }}</small>
      </label>
    </div>

    <div class="status-block">
      <span class="status-label">Estado</span>
      <div class="status-toggle" role="radiogroup" aria-label="Estado de la película">
        <button
          type="button"
          role="radio"
          :aria-checked="!form.vista"
          :class="{ active: !form.vista }"
          @click="form.vista = false"
        >
          📅 Pendiente
        </button>
        <button
          type="button"
          role="radio"
          :aria-checked="form.vista"
          :class="{ active: form.vista }"
          @click="form.vista = true"
        >
          ✓ Vista
        </button>
      </div>
    </div>

    <label v-if="form.vista">
      Fecha en que la viste
      <input v-model="form.vista_el" type="date" :max="hoy" />
      <small v-if="errores.vista_el" class="err-line">{{ errores.vista_el[0] }}</small>
    </label>

    <label v-if="form.vista">
      Reseña
      <textarea v-model="form.notas" rows="3" placeholder="Lo que pensaste de ella…" />
      <small v-if="errores.notas" class="err-line">{{ errores.notas[0] }}</small>
    </label>

    <div class="cover-field">
      <span class="cover-label">Portada</span>
      <div class="cover-row">
        <div class="cover-preview" :class="{ empty: !urlPrevia }">
          <img v-if="urlPrevia" :src="urlPrevia" alt="Portada" />
          <span v-else class="placeholder">🎬</span>
        </div>
        <div class="cover-controls">
          <input
            ref="inputArchivo"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            class="file-hidden"
            @change="alCambiarArchivo"
          />
          <button type="button" @click="inputArchivo?.click()">
            {{ urlPrevia ? 'Cambiar imagen' : 'Subir imagen' }}
          </button>
          <button v-if="urlPrevia" type="button" class="btn-danger" @click="quitarCaratula">
            Quitar
          </button>
          <small class="hint">JPG, PNG o WebP. Máx. 5 MB.</small>
        </div>
      </div>
      <small v-if="errores.caratula" class="err-line">{{ errores.caratula[0] }}</small>
    </div>

    <div class="actions">
      <button type="button" @click="$emit('cancelar')">Cancelar</button>
      <button class="btn-primary" :disabled="enviando">
        {{ enviando ? 'Guardando…' : 'Guardar' }}
      </button>
    </div>
  </form>
</template>

<style scoped>
.form { display: grid; gap: .85rem; }
.row { display: grid; grid-template-columns: 1fr 1fr; gap: .85rem; }
.row > label:only-child { grid-column: 1 / -1; }
@media (max-width: 480px) { .row { grid-template-columns: 1fr; } }

.actions { display: flex; gap: .5rem; justify-content: flex-end; margin-top: .25rem; }
.err-line { color: var(--danger); font-weight: 500; }

.status-block {
  display: grid;
  gap: .5rem;
  padding: .75rem .9rem;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface-2);
}
.status-label { color: var(--text-h); font-size: .92rem; font-weight: 500; }
.status-toggle {
  display: inline-flex;
  gap: .25rem;
  padding: .25rem;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: var(--surface);
  width: fit-content;
}
.status-toggle button {
  padding: .4rem 1rem;
  border: 0;
  background: transparent;
  border-radius: 999px;
  cursor: pointer;
  color: var(--text);
  font-weight: 500;
  font-size: .9rem;
  transition: color .15s ease, background .15s ease;
}
.status-toggle button:hover { color: var(--text-h); background: transparent; }
.status-toggle button.active {
  background: var(--accent-grad);
  color: var(--accent-fg);
  box-shadow: 0 4px 12px var(--accent-bg);
}

.select-wrap { position: relative; }
.select-wrap select {
  appearance: none;
  -webkit-appearance: none;
  padding-left: 2.1rem;
  padding-right: 2rem;
  background-image: linear-gradient(45deg, transparent 50%, var(--muted) 50%),
                    linear-gradient(135deg, var(--muted) 50%, transparent 50%);
  background-position: calc(100% - 1rem) center, calc(100% - .65rem) center;
  background-size: 5px 5px, 5px 5px;
  background-repeat: no-repeat;
}
.select-dot {
  position: absolute;
  left: .85rem;
  top: 50%;
  transform: translateY(-50%);
  width: .65rem;
  height: .65rem;
  border-radius: 50%;
  background: var(--c);
  pointer-events: none;
}

.actors-field { display: grid; gap: .35rem; }
.actors-label { color: var(--text-h); font-size: .92rem; font-weight: 500; }
.tag-input {
  display: flex;
  flex-wrap: wrap;
  gap: .35rem;
  align-items: center;
  padding: .45rem .55rem;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
  min-height: 2.55rem;
  transition: border-color .15s ease, box-shadow .15s ease;
}
.tag-input:focus-within {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-bg);
}
.tag-input input {
  flex: 1;
  min-width: 8rem;
  border: 0;
  padding: .15rem .25rem;
  background: transparent;
  outline: none;
  color: var(--text-h);
  font-size: .92rem;
}
.tag {
  display: inline-flex;
  align-items: center;
  gap: .35rem;
  padding: .2rem .55rem;
  border-radius: 999px;
  background: var(--accent-bg);
  color: var(--accent);
  border: 1px solid var(--accent-border);
  font-size: .82rem;
  font-weight: 500;
}
.tag-x {
  all: unset;
  cursor: pointer;
  font-size: 1rem;
  line-height: 1;
  padding: 0 .15rem;
  color: var(--accent);
  opacity: .7;
  transition: opacity .15s ease;
}
.tag-x:hover { opacity: 1; }

.cover-field { display: grid; gap: .35rem; }
.cover-label { color: var(--text-h); font-size: .92rem; font-weight: 500; }
.cover-row { display: flex; gap: 1rem; align-items: stretch; }
.cover-preview {
  width: 110px;
  height: 160px;
  border-radius: var(--radius-sm);
  overflow: hidden;
  border: 1px solid var(--border);
  background: var(--surface-2);
  flex-shrink: 0;
  display: grid;
  place-items: center;
}
.cover-preview.empty {
  background: linear-gradient(135deg, var(--accent-bg), var(--surface-2));
}
.cover-preview img { width: 100%; height: 100%; object-fit: cover; display: block; }
.cover-preview .placeholder { font-size: 2.5rem; opacity: .5; }
.cover-controls { display: flex; flex-direction: column; gap: .4rem; align-items: flex-start; justify-content: center; flex: 1; }
.cover-controls button { padding: .45rem .9rem; font-size: .9rem; }
.file-hidden { display: none; }
.hint { color: var(--muted); font-size: .8rem; }
</style>
