import { defineStore } from 'pinia'
import api from '@/services/api'

export const useAuthStore = defineStore('autenticacion', {
  state: () => ({
    usuario: JSON.parse(localStorage.getItem('cinelog.usuario') || 'null'),
    token: localStorage.getItem('cinelog.token') || null,
  }),

  getters: {
    estaAutenticado: (state) => Boolean(state.token),
  },

  actions: {
    persistir() {
      localStorage.setItem('cinelog.token', this.token ?? '')
      localStorage.setItem('cinelog.usuario', JSON.stringify(this.usuario))
    },

    limpiar() {
      this.usuario = null
      this.token = null
      localStorage.removeItem('cinelog.token')
      localStorage.removeItem('cinelog.usuario')
    },

    async iniciarSesion(credenciales) {
      const { data } = await api.post('/iniciar-sesion', credenciales)
      this.token = data.token
      this.usuario = data.usuario
      this.persistir()
    },

    async registrarse(datos) {
      const { data } = await api.post('/registro', datos)
      this.token = data.token
      this.usuario = data.usuario
      this.persistir()
    },

    async obtenerYo() {
      const { data } = await api.get('/yo')
      this.usuario = data
      this.persistir()
    },

    async cerrarSesion() {
      try {
        await api.post('/cerrar-sesion')
      } finally {
        this.limpiar()
      }
    },
  },
})
