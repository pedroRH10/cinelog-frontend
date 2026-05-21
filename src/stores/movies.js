import { defineStore } from 'pinia'
import api from '@/services/api'

function aFormData(obj) {
  const fd = new FormData()
  Object.entries(obj).forEach(([k, v]) => {
    if (v === undefined) return
    if (v === null) {
      fd.append(k, '')
      return
    }
    if (Array.isArray(v)) {
      if (v.length === 0) {
        fd.append(`${k}[]`, '')
      } else {
        v.forEach((item) => fd.append(`${k}[]`, String(item)))
      }
      return
    }
    if (typeof v === 'boolean') {
      fd.append(k, v ? '1' : '0')
      return
    }
    if (v instanceof File) {
      fd.append(k, v)
      return
    }
    fd.append(k, String(v))
  })
  return fd
}

function necesitaMultipart(payload) {
  return Object.values(payload).some((v) => v instanceof File) || payload.quitar_caratula === true
}

export const useMoviesStore = defineStore('peliculas', {
  state: () => ({
    lista: [],
    meta: null,
    cargando: false,
    error: null,
  }),

  actions: {
    async obtener(params = {}) {
      this.cargando = true
      this.error = null
      try {
        const { data } = await api.get('/peliculas', { params })
        this.lista = data.data
        this.meta = data.meta
      } catch (e) {
        this.error = e.response?.data?.message ?? e.message
      } finally {
        this.cargando = false
      }
    },

    async crear(payload) {
      const body = necesitaMultipart(payload) ? aFormData(payload) : payload
      const { data } = await api.post('/peliculas', body)
      this.lista.unshift(data.data)
      return data.data
    },

    async actualizar(id, payload) {
      let response
      if (necesitaMultipart(payload)) {
        const fd = aFormData(payload)
        fd.append('_method', 'PUT')
        response = await api.post(`/peliculas/${id}`, fd)
      } else {
        response = await api.put(`/peliculas/${id}`, payload)
      }
      const actualizado = response.data.data
      const idx = this.lista.findIndex((m) => m.id === id)
      if (idx !== -1) this.lista.splice(idx, 1, actualizado)
      return actualizado
    },

    async eliminar(id) {
      await api.delete(`/peliculas/${id}`)
      this.lista = this.lista.filter((m) => m.id !== id)
    },
  },
})
