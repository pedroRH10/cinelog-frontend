import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes = [
  { path: '/', name: 'inicio', component: () => import('@/views/HomeView.vue') },
  { path: '/iniciar-sesion', name: 'iniciar-sesion', component: () => import('@/views/LoginView.vue'), meta: { invitado: true } },
  { path: '/registro', name: 'registro', component: () => import('@/views/RegisterView.vue'), meta: { invitado: true } },
  { path: '/peliculas', name: 'peliculas', component: () => import('@/views/MoviesView.vue'), meta: { autenticado: true } },
  { path: '/estadisticas', name: 'estadisticas', component: () => import('@/views/StatsView.vue'), meta: { autenticado: true } },
  { path: '/configuracion', name: 'configuracion', component: () => import('@/views/SettingsView.vue'), meta: { autenticado: true } },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  if (to.meta.autenticado && !auth.estaAutenticado) return { name: 'iniciar-sesion' }
  if (to.meta.invitado && auth.estaAutenticado) return { name: 'peliculas' }
})

export default router
