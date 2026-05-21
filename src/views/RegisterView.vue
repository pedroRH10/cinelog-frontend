<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()

const formulario = reactive({ nombre: '', email: '', password: '', password_confirmation: '' })
const error = ref(null)
const cargando = ref(false)

async function enviar() {
  error.value = null
  cargando.value = true
  try {
    await auth.registrarse(formulario)
    router.push({ name: 'peliculas' })
  } catch (e) {
    error.value = e.response?.data?.message ?? 'No se pudo registrar.'
  } finally {
    cargando.value = false
  }
}
</script>

<template>
  <div class="auth-wrap">
    <form class="auth card" @submit.prevent="enviar">
      <h2>Crear cuenta</h2>
      <p class="muted sub">Empieza a registrar tus películas en segundos.</p>

      <label>
        Nombre
        <input v-model="formulario.nombre" required autocomplete="name" />
      </label>
      <label>
        Email
        <input v-model="formulario.email" type="email" required autocomplete="email" />
      </label>
      <label>
        Contraseña
        <input v-model="formulario.password" type="password" minlength="8" required autocomplete="new-password" />
      </label>
      <label>
        Repite la contraseña
        <input v-model="formulario.password_confirmation" type="password" required autocomplete="new-password" />
      </label>

      <button class="btn-primary" :disabled="cargando">
        {{ cargando ? 'Creando…' : 'Crear cuenta' }}
      </button>

      <p v-if="error" class="err">{{ error }}</p>

      <p class="alt">¿Ya tienes cuenta? <RouterLink to="/iniciar-sesion">Inicia sesión</RouterLink></p>
    </form>
  </div>
</template>

<style scoped>
.auth-wrap { display: grid; place-items: center; padding: 3rem 1rem; }
.auth { width: 100%; max-width: 420px; display: grid; gap: .9rem; padding: 2rem; }
.auth h2 { margin-bottom: .25rem; }
.sub { margin-bottom: .5rem; }
.alt { text-align: center; color: var(--text); font-size: .92rem; margin-top: .25rem; }
</style>
