<script setup>
import { colorFor } from '@/data/genres'

defineProps({
  peliculas: { type: Array, required: true },
  idSeleccionada: { type: [Number, null], default: null },
  mensajeVacio: { type: String, default: 'Aún no hay películas.' },
})
defineEmits(['seleccionar', 'editar', 'eliminar'])
</script>

<template>
  <ul v-if="peliculas.length" class="grid">
    <li
      v-for="m in peliculas"
      :key="m.id"
      class="card-poster"
      :class="{ active: m.id === idSeleccionada }"
    >
      <button type="button" class="poster" @click="$emit('seleccionar', m)">
        <div class="img" :class="{ empty: !m.url_caratula }">
          <img v-if="m.url_caratula" :src="m.url_caratula" :alt="m.titulo" loading="lazy" />
          <span v-else class="ph">🎬</span>
        </div>
        <div class="badges">
          <span v-if="m.vista" class="badge seen" title="Vista">✓ Vista</span>
          <span v-if="m.puntuacion != null" class="badge rating">★ {{ m.puntuacion }}</span>
        </div>
        <div class="overlay">
          <span class="overlay-cta">Ver detalles</span>
        </div>
      </button>
      <div class="info">
        <strong class="title">{{ m.titulo }}</strong>
        <span v-if="m.anio || m.genero" class="meta">
          <span v-if="m.anio">{{ m.anio }}</span>
          <span v-if="m.genero" class="genre-pill">
            <span class="dot" :style="{ background: colorFor(m.genero) }" />
            {{ m.genero }}
          </span>
        </span>
        <div class="row">
          <button type="button" @click.stop="$emit('editar', m)">Editar</button>
          <button type="button" class="btn-danger" @click.stop="$emit('eliminar', m)">Borrar</button>
        </div>
      </div>
    </li>
  </ul>
  <div v-else class="empty card">
    <p class="muted">{{ mensajeVacio }}</p>
  </div>
</template>

<style scoped>
.grid {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
  gap: 1.5rem;
}
.card-poster { display: grid; gap: .6rem; }
.poster {
  all: unset;
  cursor: pointer;
  position: relative;
  display: block;
  aspect-ratio: 2 / 3;
  border-radius: var(--radius);
  overflow: hidden;
  border: 1px solid var(--border);
  background: var(--surface-2);
  transition: transform .2s ease, border-color .15s ease, box-shadow .2s ease;
}
.poster:hover {
  transform: translateY(-4px);
  border-color: var(--accent-border);
  box-shadow: var(--shadow);
}
.card-poster.active .poster {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-bg), var(--shadow);
}
.img {
  width: 100%;
  height: 100%;
  display: grid;
  place-items: center;
}
.img.empty {
  background: linear-gradient(135deg, var(--accent-bg), var(--surface-2));
}
.img img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.img .ph { font-size: 3.5rem; opacity: .45; }
.badges {
  position: absolute;
  top: .5rem;
  left: .5rem;
  right: .5rem;
  display: flex;
  justify-content: space-between;
  gap: .35rem;
  pointer-events: none;
}
.badge {
  display: inline-flex;
  align-items: center;
  padding: .2rem .55rem;
  border-radius: 999px;
  font-size: .75rem;
  font-weight: 600;
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  background: rgba(0, 0, 0, .55);
  color: #fff;
  letter-spacing: .02em;
}
.badge.seen { background: rgba(16, 185, 129, .85); }
.badge.rating { background: rgba(168, 85, 247, .9); margin-left: auto; }
.overlay {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: end center;
  padding-bottom: 1rem;
  background: linear-gradient(to top, rgba(0, 0, 0, .7) 0%, rgba(0, 0, 0, 0) 50%);
  opacity: 0;
  transition: opacity .2s ease;
}
.poster:hover .overlay { opacity: 1; }
.overlay-cta {
  color: #fff;
  font-size: .85rem;
  font-weight: 600;
  letter-spacing: .03em;
  padding: .35rem .8rem;
  border-radius: 999px;
  background: rgba(168, 85, 247, .9);
  backdrop-filter: blur(8px);
}
.info { display: grid; gap: .25rem; padding: 0 .15rem; }
.title {
  color: var(--text-h);
  font-weight: 600;
  line-height: 1.3;
  font-size: .95rem;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.meta { color: var(--muted); font-size: .8rem; display: inline-flex; gap: .5rem; align-items: center; flex-wrap: wrap; }
.genre-pill { display: inline-flex; align-items: center; gap: .35rem; color: var(--text-h); }
.dot { width: .55rem; height: .55rem; border-radius: 50%; flex-shrink: 0; box-shadow: 0 0 0 2px color-mix(in srgb, currentColor 0%, transparent); }
.row { display: flex; gap: .35rem; margin-top: .35rem; }
.row button { padding: .3rem .55rem; font-size: .8rem; flex: 1; }
.empty { text-align: center; padding: 2.5rem 1.25rem; }
</style>
