<script setup>
import { colorFor } from '@/data/genres'

defineProps({
  pelicula: { type: Object, required: true },
})
defineEmits(['editar', 'eliminar', 'cerrar'])

function formatearFecha(iso) {
  if (!iso) return ''
  const datePart = String(iso).substring(0, 10)
  const [y, m, d] = datePart.split('-').map(Number)
  if (!y || !m || !d) return ''
  return new Date(y, m - 1, d).toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}
</script>

<template>
  <article class="details card">
    <button type="button" class="close" aria-label="Cerrar" @click="$emit('cerrar')">×</button>

    <div class="layout">
      <div class="cover" :class="{ empty: !pelicula.url_caratula }">
        <img v-if="pelicula.url_caratula" :src="pelicula.url_caratula" :alt="`Portada de ${pelicula.titulo}`" />
        <span v-else class="ph">🎬</span>
      </div>

      <div class="info">
        <h3>{{ pelicula.titulo }}</h3>

        <div class="badges">
          <span v-if="pelicula.puntuacion != null" class="rating">★ {{ pelicula.puntuacion }} / 10</span>
          <span :class="['chip', pelicula.vista ? 'on' : 'off']">
            {{ pelicula.vista ? 'Vista' : 'Pendiente' }}
          </span>
          <span
            v-if="pelicula.genero"
            class="genre-chip"
            :style="{ '--c': colorFor(pelicula.genero) }"
          >
            {{ pelicula.genero }}
          </span>
        </div>

        <dl>
          <template v-if="pelicula.director"><dt>Director</dt><dd>{{ pelicula.director }}</dd></template>
          <template v-if="pelicula.anio"><dt>Año</dt><dd>{{ pelicula.anio }}</dd></template>
          <template v-if="pelicula.vista && pelicula.vista_el">
            <dt>Vista el</dt>
            <dd>{{ formatearFecha(pelicula.vista_el) }}</dd>
          </template>
        </dl>

        <div v-if="pelicula.actores && pelicula.actores.length" class="actors">
          <h4>Reparto</h4>
          <ul class="actor-list">
            <li v-for="a in pelicula.actores" :key="a">{{ a }}</li>
          </ul>
        </div>

        <div v-if="pelicula.notas" class="notes">
          <h4>Reseña</h4>
          <p>{{ pelicula.notas }}</p>
        </div>

        <footer class="actions">
          <button type="button" class="btn-danger" @click="$emit('eliminar', pelicula)">Borrar</button>
          <button type="button" class="btn-primary" @click="$emit('editar', pelicula)">Editar</button>
        </footer>
      </div>
    </div>
  </article>
</template>

<style scoped>
.details { padding: 1.75rem; position: relative; }
.close {
  position: absolute;
  top: .75rem;
  right: .75rem;
  all: unset;
  cursor: pointer;
  font-size: 1.4rem;
  line-height: 1;
  padding: .25rem .55rem;
  color: var(--muted);
  border-radius: var(--radius-sm);
  transition: color .15s ease, background .15s ease;
}
.close:hover { color: var(--text-h); background: var(--surface-2); }

.layout {
  display: grid;
  grid-template-columns: 220px 1fr;
  gap: 1.75rem;
  align-items: start;
}
@media (max-width: 600px) { .layout { grid-template-columns: 1fr; } }

.cover {
  aspect-ratio: 2 / 3;
  border-radius: var(--radius);
  overflow: hidden;
  border: 1px solid var(--border);
  background: var(--surface-2);
  display: grid;
  place-items: center;
  box-shadow: var(--shadow);
}
.cover.empty { background: linear-gradient(135deg, var(--accent-bg), var(--surface-2)); }
.cover img { width: 100%; height: 100%; object-fit: cover; display: block; }
.cover .ph { font-size: 3.5rem; opacity: .45; }

.info h3 {
  margin: 0 0 .75rem;
  font-size: 1.75rem;
  letter-spacing: -.02em;
  padding-right: 2rem;
}
.badges {
  display: flex;
  gap: .5rem;
  align-items: center;
  flex-wrap: wrap;
  margin-bottom: 1.25rem;
}
.rating {
  background: var(--accent-bg);
  color: var(--accent);
  border: 1px solid var(--accent-border);
  padding: .3rem .75rem;
  border-radius: 999px;
  font-size: .9rem;
  font-weight: 600;
}
.chip {
  display: inline-block;
  padding: .25rem .75rem;
  border-radius: 999px;
  font-size: .85rem;
  font-weight: 500;
  border: 1px solid var(--border);
}
.chip.on {
  color: var(--success);
  border-color: var(--success);
  background: rgba(16, 185, 129, .08);
}
.chip.off { color: var(--muted); }
.genre-chip {
  display: inline-block;
  padding: .25rem .75rem;
  border-radius: 999px;
  font-size: .85rem;
  font-weight: 600;
  color: var(--c);
  background: color-mix(in srgb, var(--c) 14%, transparent);
  border: 1px solid color-mix(in srgb, var(--c) 40%, transparent);
}

dl {
  display: grid;
  grid-template-columns: max-content 1fr;
  gap: .55rem 1rem;
  margin: 0 0 1.25rem;
}
dt {
  font-weight: 600;
  color: var(--muted);
  font-size: .85rem;
  text-transform: uppercase;
  letter-spacing: .04em;
}
dd { margin: 0; color: var(--text-h); }

.actors { margin: 0 0 1.25rem; }
.actors h4 {
  margin: 0 0 .5rem;
  font-size: .8rem;
  color: var(--muted);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: .05em;
}
.actor-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-wrap: wrap;
  gap: .4rem;
}
.actor-list li {
  padding: .25rem .65rem;
  border-radius: 999px;
  background: var(--surface-2);
  border: 1px solid var(--border);
  font-size: .85rem;
  color: var(--text-h);
}

.notes { margin: 0 0 1.25rem; }
.notes h4 {
  margin: 0 0 .5rem;
  font-size: .8rem;
  color: var(--muted);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: .05em;
}
.notes p {
  white-space: pre-wrap;
  line-height: 1.65;
  color: var(--text-h);
  margin: 0;
}

.actions { display: flex; gap: .5rem; justify-content: flex-end; }
</style>
