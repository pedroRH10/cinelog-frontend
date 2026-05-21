<script setup>
import { watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useThemeStore } from '@/stores/theme'
import logoUrl from '@/assets/Logo-CineLog.png'

const auth = useAuthStore()
const tema = useThemeStore()
const router = useRouter()

const anioActual = new Date().getFullYear()

watch(
  () => auth.usuario?.modo_tema,
  (modo) => {
    if ((modo === 'light' || modo === 'dark') && modo !== tema.modo) {
      tema.cambiarLocal(modo)
    }
  },
)

async function cerrarSesion() {
  await auth.cerrarSesion()
  router.push({ name: 'inicio' })
}
</script>

<template>
  <header class="nav">
    <RouterLink to="/" class="brand" aria-label="CineLog — Inicio">
      <img :src="logoUrl" alt="CineLog" class="logo" />
    </RouterLink>
    <nav>
      <RouterLink to="/">Inicio</RouterLink>
      <RouterLink v-if="auth.estaAutenticado" to="/peliculas">Películas</RouterLink>
      <RouterLink v-if="auth.estaAutenticado" to="/estadisticas">Estadísticas</RouterLink>
      <RouterLink v-if="auth.estaAutenticado" to="/configuracion">Ajustes</RouterLink>
      <RouterLink v-if="!auth.estaAutenticado" to="/iniciar-sesion">Entrar</RouterLink>
      <RouterLink v-if="!auth.estaAutenticado" to="/registro" class="register-cta">Registro</RouterLink>
      <button v-if="auth.estaAutenticado" @click="cerrarSesion">Salir</button>
    </nav>
  </header>

  <main>
    <RouterView />
  </main>

  <footer class="footer">
    <div class="footer-inner">
      <div class="brand-block">
        <RouterLink to="/" class="footer-brand" aria-label="CineLog — Inicio">
          <img :src="logoUrl" alt="CineLog" class="logo" />
        </RouterLink>
        <p class="tagline">Tu bitácora personal de cine.</p>
      </div>

      <nav class="footer-links" aria-label="Pie de página">
        <h4>Navegación</h4>
        <ul>
          <li><RouterLink to="/">Inicio</RouterLink></li>
          <template v-if="auth.estaAutenticado">
            <li><RouterLink to="/peliculas">Películas</RouterLink></li>
            <li><RouterLink to="/estadisticas">Estadísticas</RouterLink></li>
            <li><RouterLink to="/configuracion">Ajustes</RouterLink></li>
          </template>
          <template v-else>
            <li><RouterLink to="/iniciar-sesion">Iniciar sesión</RouterLink></li>
            <li><RouterLink to="/registro">Crear cuenta</RouterLink></li>
          </template>
        </ul>
      </nav>

      <div class="footer-links">
        <h4>Sobre CineLog</h4>
        <ul>
          <li>Registra tus películas</li>
          <li>Marca pendientes y vistas</li>
          <li>Sigue tus estadísticas</li>
        </ul>
      </div>
    </div>

    <div class="footer-bottom">
      <span>© {{ anioActual }} CineLog</span>
      <span class="made">Hecho con <span class="heart">💜</span></span>
    </div>
  </footer>
</template>

<style>
#app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}
main { flex: 1; }

.nav {
  display: flex;
  gap: 1.5rem;
  padding: .9rem 2rem;
  align-items: center;
  position: sticky;
  top: 0;
  z-index: 10;
  background: rgba(255, 255, 255, .75);
  backdrop-filter: saturate(180%) blur(14px);
  -webkit-backdrop-filter: saturate(180%) blur(14px);
  border-bottom: 1px solid var(--border);
}
:root[data-theme='dark'] .nav {
  background: rgba(7, 6, 13, .65);
}
.brand {
  display: inline-flex;
  align-items: center;
  gap: .55rem;
  font-weight: 700;
  font-size: 1.15rem;
  margin-right: auto;
  color: var(--text-h);
  letter-spacing: -.01em;
}
.brand:hover { color: var(--text-h); }
.brand .logo {
  height: 3.5rem;
  width: auto;
  display: block;
  filter: drop-shadow(0 2px 12px var(--accent-bg));
}
.brand-text {
  background: var(--accent-grad);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.nav nav {
  display: flex;
  gap: .35rem;
  align-items: center;
}
.nav nav a {
  color: var(--text);
  font-weight: 500;
  font-size: .95rem;
  padding: .4rem .75rem;
  border-radius: var(--radius-sm);
  transition: color .15s ease, background-color .15s ease;
}
.nav nav a:hover { color: var(--text-h); background: var(--accent-bg); }
.nav nav a.router-link-active { color: var(--accent); background: var(--accent-bg); }
.register-cta {
  color: var(--accent-fg) !important;
  background: var(--accent-grad) !important;
  font-weight: 600;
  box-shadow: 0 6px 16px var(--accent-bg);
}
.register-cta:hover { filter: brightness(1.08); color: var(--accent-fg) !important; }
.nav button {
  padding: .4rem .9rem;
  font-size: .9rem;
}
@media (max-width: 720px) {
  .nav { padding: .75rem 1rem; gap: .75rem; flex-wrap: wrap; }
  .nav nav { gap: .25rem; flex-wrap: wrap; }
  .nav nav a { padding: .3rem .55rem; font-size: .88rem; }
}

.footer {
  margin-top: 4rem;
  padding: 2.5rem 2rem 1.5rem;
  border-top: 1px solid var(--border);
  background:
    linear-gradient(180deg, transparent, var(--accent-bg) 200%),
    var(--surface);
  position: relative;
}
:root[data-theme='dark'] .footer {
  background:
    linear-gradient(180deg, transparent, rgba(168, 85, 247, .04)),
    rgba(7, 6, 13, .4);
}
.footer-inner {
  max-width: 1280px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 1.5fr 1fr 1fr;
  gap: 2.5rem;
  padding-bottom: 1.75rem;
}
@media (max-width: 720px) {
  .footer-inner { grid-template-columns: 1fr; gap: 1.5rem; }
  .footer { padding: 2rem 1.25rem 1.25rem; }
}
.brand-block { display: grid; gap: .5rem; align-content: start; }
.footer-brand {
  display: inline-flex;
  align-items: center;
  gap: .55rem;
  font-weight: 700;
  font-size: 1.15rem;
  color: var(--text-h);
  width: fit-content;
}
.footer-brand:hover { color: var(--text-h); }
.footer-brand .logo {
  height: 4rem;
  width: auto;
  display: block;
  filter: drop-shadow(0 2px 12px var(--accent-bg));
}
.tagline { color: var(--muted); font-size: .9rem; margin: 0; max-width: 280px; line-height: 1.5; }

.footer-links h4 {
  margin: 0 0 .75rem;
  font-size: .8rem;
  text-transform: uppercase;
  letter-spacing: .06em;
  color: var(--muted);
  font-weight: 600;
}
.footer-links ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: .4rem;
}
.footer-links li {
  font-size: .9rem;
  color: var(--text);
}
.footer-links a {
  color: var(--text);
  font-weight: 500;
  transition: color .15s ease;
}
.footer-links a:hover { color: var(--accent); }

.footer-bottom {
  max-width: 1280px;
  margin: 0 auto;
  padding-top: 1.25rem;
  border-top: 1px solid var(--border);
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: .75rem;
  font-size: .85rem;
  color: var(--muted);
}
.made .heart {
  color: var(--accent-2);
  display: inline-block;
  transition: transform .2s ease;
}
.made:hover .heart { transform: scale(1.2); }
</style>
