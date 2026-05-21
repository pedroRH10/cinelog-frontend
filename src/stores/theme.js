import { defineStore } from 'pinia'
import api from '@/services/api'
import { useAuthStore } from '@/stores/auth'

const STORAGE_KEY = 'cinelog.tema'

function detectarInicial() {
  const guardado = localStorage.getItem(STORAGE_KEY)
  if (guardado === 'light' || guardado === 'dark') return guardado
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
    return 'dark'
  }
  return 'light'
}

export const useThemeStore = defineStore('tema', {
  state: () => ({
    modo: detectarInicial(),
    guardando: false,
    error: null,
  }),

  actions: {
    aplicar() {
      document.documentElement.setAttribute('data-theme', this.modo)
    },

    cambiarLocal(modo) {
      if (modo !== 'light' && modo !== 'dark') return
      this.modo = modo
      localStorage.setItem(STORAGE_KEY, modo)
      this.aplicar()
    },

    inicializar() {
      const auth = useAuthStore()
      if (auth.usuario?.modo_tema === 'light' || auth.usuario?.modo_tema === 'dark') {
        this.cambiarLocal(auth.usuario.modo_tema)
      } else {
        this.aplicar()
      }
    },

    async guardar(modo) {
      this.cambiarLocal(modo)

      const auth = useAuthStore()
      if (!auth.estaAutenticado) return

      this.guardando = true
      this.error = null
      try {
        const { data } = await api.put('/usuario/preferencias', { modo_tema: modo })
        const usuario = data.data ?? data
        if (auth.usuario) {
          auth.usuario.modo_tema = usuario.modo_tema
          auth.persistir()
        }
      } catch (e) {
        this.error = e.response?.data?.message ?? 'No se pudo guardar la preferencia.'
      } finally {
        this.guardando = false
      }
    },
  },
})
