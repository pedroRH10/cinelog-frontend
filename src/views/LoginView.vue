<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()

const formulario = reactive({ email: '', password: '' })
const error = ref(null)
const cargando = ref(false)

async function enviar() {
  error.value = null
  cargando.value = true
  try {
    await auth.iniciarSesion(formulario)
    router.push({ name: 'peliculas' })
  } catch (e) {
    error.value = e.response?.data?.message ?? 'No se pudo iniciar sesión.'
  } finally {
    cargando.value = false
  }
}
</script>

<template>
  <div class="auth-wrap">
    <form class="auth card" @submit.prevent="enviar">
      <h2>Iniciar sesión</h2>
      <p class="muted sub">Bienvenido de nuevo a tu bitácora.</p>

      <label>
        Email
        <input v-model="formulario.email" type="email" required autocomplete="email" />
      </label>
      <label>
        Contraseña
        <input v-model="formulario.password" type="password" required autocomplete="current-password" />
      </label>

      <button class="btn-primary" :disabled="cargando">
        {{ cargando ? 'Entrando…' : 'Entrar' }}
      </button>

      <p v-if="error" class="err">{{ error }}</p>

      <p class="alt">¿No tienes cuenta? <RouterLink to="/registro">Regístrate</RouterLink></p>
    </form>
  </div>
</template>

<style scoped>
.auth-wrap { display: grid; place-items: center; padding: 3rem 1rem; }
.auth { width: 100%; max-width: 400px; display: grid; gap: .9rem; padding: 2rem; }
.auth h2 { margin-bottom: .25rem; }
.sub { margin-bottom: .5rem; }
.alt { text-align: center; color: var(--text); font-size: .92rem; margin-top: .25rem; }
</style>
