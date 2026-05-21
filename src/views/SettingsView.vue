<script setup>
import { useThemeStore } from '@/stores/theme'

const tema = useThemeStore()

function elegir(modo) {
  if (tema.modo !== modo) tema.guardar(modo)
}
</script>

<template>
  <section class="settings">
    <header class="head">
      <h2>Ajustes</h2>
      <p class="muted">Personaliza tu experiencia.</p>
    </header>

    <div class="card">
      <h3>Tema</h3>
      <p class="muted desc">Elige cómo quieres ver CineLog. Tu preferencia se guarda en tu cuenta.</p>

      <div class="toggle" role="radiogroup" aria-label="Tema">
        <button
          type="button"
          role="radio"
          :aria-checked="tema.modo === 'light'"
          :class="{ active: tema.modo === 'light' }"
          :disabled="tema.guardando"
          @click="elegir('light')"
        >
          ☀ Claro
        </button>
        <button
          type="button"
          role="radio"
          :aria-checked="tema.modo === 'dark'"
          :class="{ active: tema.modo === 'dark' }"
          :disabled="tema.guardando"
          @click="elegir('dark')"
        >
          ☾ Oscuro
        </button>
      </div>

      <p v-if="tema.guardando" class="muted status">Guardando…</p>
      <p v-if="tema.error" class="err status">{{ tema.error }}</p>
    </div>
  </section>
</template>

<style scoped>
.settings { max-width: 640px; margin: 2.5rem auto; padding: 0 1.5rem; display: grid; gap: 1rem; }
.head h2 { margin: 0; }
.desc { margin: .5rem 0 1rem; }
.toggle {
  display: inline-flex;
  gap: .25rem;
  padding: .25rem;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: var(--surface-2);
}
.toggle button {
  padding: .5rem 1.2rem;
  border: 0;
  background: transparent;
  border-radius: 999px;
  cursor: pointer;
  color: var(--text);
  font-weight: 500;
  transition: color .15s ease, background .15s ease;
}
.toggle button:hover { color: var(--text-h); background: transparent; }
.toggle button.active {
  background: var(--accent-grad);
  color: var(--accent-fg);
  box-shadow: 0 4px 12px var(--accent-bg);
}
.toggle button:disabled { opacity: .6; cursor: not-allowed; }
.status { margin-top: .75rem; }
</style>
