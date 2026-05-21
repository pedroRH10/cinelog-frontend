<script setup>
import { computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useMoviesStore } from '@/stores/movies'
import { useStatsStore } from '@/stores/stats'
import { colorFor } from '@/data/genres'

const auth = useAuthStore()
const peliculasStore = useMoviesStore()
const statsStore = useStatsStore()

onMounted(async () => {
  if (!auth.estaAutenticado) return
  await Promise.all([
    peliculasStore.lista.length ? Promise.resolve() : peliculasStore.obtener(),
    statsStore.anuales ? Promise.resolve() : statsStore.obtenerAnuales(),
  ])
})

const totalPeliculas = computed(() => peliculasStore.lista.length)
const totalVistas = computed(() => peliculasStore.lista.filter((m) => m.vista).length)
const totalPendientes = computed(() => peliculasStore.lista.filter((m) => !m.vista).length)
const puntuacionMedia = computed(() => statsStore.anuales?.puntuacion_media ?? 0)
const generosTop = computed(() => (statsStore.anuales?.generos_principales ?? []).slice(0, 4))

const vistasRecientes = computed(() =>
  peliculasStore.lista
    .filter((m) => m.vista && m.vista_el)
    .slice()
    .sort((a, b) => String(b.vista_el).localeCompare(String(a.vista_el)))
    .slice(0, 4),
)

const pendientesRecientes = computed(() =>
  peliculasStore.lista.filter((m) => !m.vista).slice(0, 4),
)

function formatearDia(iso) {
  if (!iso) return ''
  const datePart = String(iso).substring(0, 10)
  const [y, m, d] = datePart.split('-').map(Number)
  if (!y || !m || !d) return ''
  return new Date(y, m - 1, d).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })
}
</script>

<template>
  <section class="home">
    <div class="glow" aria-hidden="true" />

    <div class="hero" :class="{ compact: auth.estaAutenticado }">
      <span class="badge">
        {{ auth.usuario ? `Hola, ${auth.usuario.nombre} 👋` : 'Tu bitácora de cine' }}
      </span>
      <h1 v-if="!auth.estaAutenticado">
        Cada película,<br />
        <span class="grad">cada emoción.</span>
      </h1>
      <h1 v-else>
        Bienvenido de vuelta a <span class="grad">CineLog</span>
      </h1>
      <p class="lead">
        <template v-if="!auth.estaAutenticado">
          Registra lo que ves, ponle nota, escribe tu reseña y descubre tus patrones
          con estadísticas visuales.
        </template>
        <template v-else>Un vistazo rápido a tu actividad.</template>
      </p>

      <div v-if="!auth.estaAutenticado" class="cta">
        <RouterLink to="/registro" class="cta-btn primary">Crear cuenta gratis</RouterLink>
        <RouterLink to="/iniciar-sesion" class="cta-btn">Iniciar sesión</RouterLink>
      </div>
    </div>

    <template v-if="auth.estaAutenticado">
      <div class="kpis">
        <div class="kpi card">
          <span class="num">{{ totalPeliculas }}</span>
          <span class="label">en tu colección</span>
        </div>
        <div class="kpi card">
          <span class="num">{{ totalVistas }}</span>
          <span class="label">{{ totalVistas === 1 ? 'vista' : 'vistas' }}</span>
        </div>
        <div class="kpi card">
          <span class="num">{{ totalPendientes }}</span>
          <span class="label">{{ totalPendientes === 1 ? 'pendiente' : 'pendientes' }}</span>
        </div>
        <div class="kpi card">
          <span class="num">
            {{ puntuacionMedia || '—' }}<small>/ 10</small>
          </span>
          <span class="label">nota media</span>
        </div>
      </div>

      <div class="card">
        <header class="section-head">
          <h3>Lo último que has visto</h3>
          <RouterLink to="/peliculas" class="see-more">Ver todas →</RouterLink>
        </header>
        <div v-if="vistasRecientes.length" class="recent">
          <article v-for="m in vistasRecientes" :key="m.id" class="recent-card">
            <div class="poster" :class="{ empty: !m.url_caratula }">
              <img v-if="m.url_caratula" :src="m.url_caratula" :alt="m.titulo" loading="lazy" />
              <span v-else class="ph">🎬</span>
              <span v-if="m.puntuacion != null" class="rating-badge">★ {{ m.puntuacion }}</span>
            </div>
            <strong class="title">{{ m.titulo }}</strong>
            <span class="when">{{ formatearDia(m.vista_el) }}</span>
          </article>
        </div>
        <p v-else class="muted">
          Aún no has marcado ninguna como vista.
          <RouterLink to="/peliculas">Empieza aquí →</RouterLink>
        </p>
      </div>

      <div class="dual">
        <div class="card">
          <header class="section-head">
            <h3>Géneros favoritos</h3>
            <RouterLink to="/estadisticas" class="see-more">Ver estadísticas →</RouterLink>
          </header>
          <ul v-if="generosTop.length" class="genre-list">
            <li v-for="g in generosTop" :key="g.genero">
              <span class="dot" :style="{ background: colorFor(g.genero) }" />
              <strong>{{ g.genero }}</strong>
              <span class="count muted">
                {{ g.total }} {{ g.total === 1 ? 'peli' : 'pelis' }}
              </span>
            </li>
          </ul>
          <p v-else class="muted">Asigna géneros para ver tu ranking.</p>
        </div>

        <div class="card">
          <header class="section-head">
            <h3>Pendientes</h3>
            <RouterLink to="/peliculas" class="see-more">Ver todas →</RouterLink>
          </header>
          <ul v-if="pendientesRecientes.length" class="pending-list">
            <li v-for="m in pendientesRecientes" :key="m.id">
              <div class="thumb" :class="{ empty: !m.url_caratula }">
                <img v-if="m.url_caratula" :src="m.url_caratula" :alt="m.titulo" loading="lazy" />
                <span v-else>🎬</span>
              </div>
              <div class="row-info">
                <strong>{{ m.titulo }}</strong>
                <span v-if="m.genero" class="genre-pill">
                  <span class="dot small" :style="{ background: colorFor(m.genero) }" />
                  {{ m.genero }}
                </span>
              </div>
            </li>
          </ul>
          <p v-else class="muted">No tienes películas en tu lista de pendientes.</p>
        </div>
      </div>
    </template>

    <div v-else class="features">
      <div class="feature">
        <div class="ico">🎞</div>
        <h3>Catálogo personal</h3>
        <p>Organiza tus películas con director, género, año y nota.</p>
      </div>
      <div class="feature">
        <div class="ico">📊</div>
        <h3>Estadísticas</h3>
        <p>Gráficos de géneros favoritos y películas vistas por año.</p>
      </div>
      <div class="feature">
        <div class="ico">🌙</div>
        <h3>Tema claro u oscuro</h3>
        <p>Tu preferencia se guarda en tu cuenta y te sigue por dispositivo.</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.home {
  position: relative;
  max-width: 1100px;
  margin: 3rem auto 3rem;
  padding: 0 1.5rem;
  display: grid;
  gap: 1.25rem;
}
.glow {
  position: absolute;
  inset: -2rem -10% auto;
  height: 380px;
  background:
    radial-gradient(40rem 20rem at 30% 20%, var(--accent-bg), transparent 60%),
    radial-gradient(30rem 20rem at 80% 30%, rgba(217, 70, 239, .12), transparent 60%);
  z-index: -1;
  filter: blur(40px);
}

.hero { text-align: center; padding: 1rem 0 1.5rem; }
.hero.compact { padding: 1rem 0 .5rem; }
.badge {
  display: inline-block;
  padding: .35rem .9rem;
  border-radius: 999px;
  background: var(--accent-bg);
  color: var(--accent);
  font-size: .85rem;
  font-weight: 500;
  border: 1px solid var(--accent-border);
  margin-bottom: 1rem;
}
.hero h1 {
  font-size: clamp(2rem, 5vw, 3.25rem);
  line-height: 1.05;
  margin-bottom: .75rem;
}
.hero.compact h1 { font-size: clamp(1.75rem, 4vw, 2.25rem); }
.grad {
  background: var(--accent-grad);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.lead {
  font-size: 1.05rem;
  color: var(--text);
  max-width: 540px;
  margin: 0 auto;
  line-height: 1.6;
}
.cta {
  display: flex;
  gap: .75rem;
  justify-content: center;
  flex-wrap: wrap;
  margin-top: 1.75rem;
}
.cta-btn {
  display: inline-flex;
  align-items: center;
  padding: .8rem 1.6rem;
  border-radius: var(--radius-sm);
  font-weight: 500;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text-h);
  transition: background .15s ease, border-color .15s ease, transform .05s ease, box-shadow .15s ease;
}
.cta-btn:hover {
  border-color: var(--accent-border);
  background: var(--accent-bg);
  color: var(--text-h);
  transform: translateY(-1px);
}
.cta-btn.primary {
  background: var(--accent-grad);
  color: var(--accent-fg);
  border-color: transparent;
  box-shadow: 0 8px 24px var(--accent-bg);
}
.cta-btn.primary:hover { filter: brightness(1.08); color: var(--accent-fg); background: var(--accent-grad); }

.kpis {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
}
.kpi { display: grid; gap: .35rem; padding: 1.1rem 1.25rem; }
.kpi .label { color: var(--muted); font-size: .85rem; font-weight: 500; }
.kpi .num {
  font-size: 2.2rem;
  font-weight: 700;
  letter-spacing: -.02em;
  background: var(--accent-grad);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.kpi .num small { font-size: .9rem; color: var(--muted); margin-left: .15rem; -webkit-text-fill-color: var(--muted); }

.section-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 1rem;
  flex-wrap: wrap;
  margin-bottom: 1rem;
}
.section-head h3 { margin: 0; }
.see-more { font-size: .9rem; font-weight: 500; }

.recent {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 1rem;
}
.recent-card { display: grid; gap: .5rem; min-width: 0; }
.poster {
  position: relative;
  aspect-ratio: 2 / 3;
  border-radius: var(--radius-sm);
  overflow: hidden;
  border: 1px solid var(--border);
  background: var(--surface-2);
  display: grid;
  place-items: center;
}
.poster.empty {
  background: linear-gradient(135deg, var(--accent-bg), var(--surface-2));
}
.poster img { width: 100%; height: 100%; object-fit: cover; display: block; }
.poster .ph { font-size: 2.5rem; opacity: .45; }
.rating-badge {
  position: absolute;
  top: .4rem;
  right: .4rem;
  background: rgba(168, 85, 247, .9);
  color: #fff;
  padding: .15rem .5rem;
  border-radius: 999px;
  font-size: .75rem;
  font-weight: 600;
  backdrop-filter: blur(8px);
}
.recent-card .title {
  color: var(--text-h);
  font-weight: 600;
  font-size: .92rem;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.recent-card .when { color: var(--muted); font-size: .8rem; }

.dual {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1rem;
}

.genre-list { list-style: none; margin: 0; padding: 0; display: grid; gap: .5rem; }
.genre-list li {
  display: flex;
  align-items: center;
  gap: .6rem;
  padding: .55rem .75rem;
  border-radius: var(--radius-sm);
  background: var(--surface-2);
  border: 1px solid var(--border);
}
.genre-list .dot { width: .65rem; height: .65rem; border-radius: 50%; flex-shrink: 0; }
.genre-list strong { color: var(--text-h); font-weight: 600; flex: 1; }
.genre-list .count { font-size: .85rem; }

.pending-list { list-style: none; margin: 0; padding: 0; display: grid; gap: .5rem; }
.pending-list li {
  display: flex;
  gap: .65rem;
  align-items: center;
  padding: .5rem .65rem;
  border-radius: var(--radius-sm);
  background: var(--surface-2);
  border: 1px solid var(--border);
}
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
.thumb.empty { background: linear-gradient(135deg, var(--accent-bg), var(--surface)); }
.thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
.row-info { display: grid; gap: .15rem; min-width: 0; }
.row-info strong { color: var(--text-h); font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: .92rem; }
.genre-pill { display: inline-flex; align-items: center; gap: .3rem; color: var(--muted); font-size: .8rem; }
.dot.small { width: .5rem; height: .5rem; border-radius: 50%; flex-shrink: 0; }

.features {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1rem;
  text-align: left;
  margin-top: 1.5rem;
}
.feature {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 1.25rem;
  transition: border-color .15s ease, transform .15s ease, box-shadow .15s ease;
}
.feature:hover {
  border-color: var(--accent-border);
  transform: translateY(-2px);
  box-shadow: var(--shadow);
}
.feature .ico { font-size: 1.75rem; margin-bottom: .5rem; }
.feature h3 { margin-bottom: .35rem; }
.feature p { color: var(--text); font-size: .95rem; line-height: 1.5; }
</style>
