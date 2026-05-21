import { defineStore } from 'pinia'
import api from '@/services/api'

export const useStatsStore = defineStore('estadisticas', {
  state: () => ({
    propias: null,
    global: null,
    anuales: null,
    cargando: false,
    error: null,
  }),

  actions: {
    async obtenerPropias() {
      this.cargando = true
      try {
        const { data } = await api.get('/estadisticas/yo')
        this.propias = data
      } finally {
        this.cargando = false
      }
    },

    async obtenerGlobales() {
      const { data } = await api.get('/estadisticas/global')
      this.global = data
    },

    async obtenerAnuales(anio = null) {
      this.cargando = true
      this.error = null
      if (this.anuales) {
        this.anuales = {
          ...this.anuales,
          peliculas_vistas: [],
          vistas_por_mes: this.anuales.vistas_por_mes?.map((m) => ({ ...m, total: 0 })) ?? [],
        }
      }
      try {
        const params = anio ? { anio, _t: Date.now() } : { _t: Date.now() }
        const { data } = await api.get('/estadisticas-anuales', { params })
        this.anuales = data
      } catch (e) {
        this.error = e.response?.data?.message ?? e.message
      } finally {
        this.cargando = false
      }
    },
  },
})
