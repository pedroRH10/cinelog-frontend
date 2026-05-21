<script setup>
import { onMounted, onBeforeUnmount, ref, watch } from 'vue'
import { Chart, registerables } from 'chart.js'

Chart.register(...registerables)

const props = defineProps({
  labels: { type: Array, required: true },
  data: { type: Array, required: true },
  label: { type: String, default: '' },
  color: { type: [String, Array], default: '#a855f7' },
})

const canvas = ref(null)
let chart = null
let observer = null

function readVar(name, fallback) {
  if (typeof window === 'undefined') return fallback
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  return v || fallback
}

function makeGradient(ctx, color, height) {
  const grad = ctx.createLinearGradient(0, 0, 0, height)
  grad.addColorStop(0, color)
  grad.addColorStop(1, color + '55')
  return grad
}

function build() {
  if (!canvas.value) return
  if (chart) chart.destroy()

  const ctx = canvas.value.getContext('2d')
  const height = canvas.value.height || 280

  const isMulti = Array.isArray(props.color)
  const backgroundColor = isMulti
    ? props.color.map((c) => makeGradient(ctx, c, height))
    : makeGradient(ctx, props.color, height)
  const borderColor = isMulti ? props.color : props.color
  const hoverBackgroundColor = isMulti ? props.color : props.color

  const gridColor = readVar('--border', '#e6e4ee')
  const tickColor = readVar('--muted', '#908ea0')
  const textHColor = readVar('--text-h', '#14121c')

  chart = new Chart(canvas.value, {
    type: 'bar',
    data: {
      labels: props.labels,
      datasets: [
        {
          label: props.label,
          data: props.data,
          backgroundColor,
          borderColor,
          borderWidth: 1,
          borderRadius: 8,
          hoverBackgroundColor,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: !!props.label && !isMulti,
          labels: { color: textHColor, font: { weight: 500 } },
        },
        tooltip: {
          backgroundColor: readVar('--surface-2', '#1a1827'),
          titleColor: textHColor,
          bodyColor: textHColor,
          borderColor: gridColor,
          borderWidth: 1,
          padding: 10,
          cornerRadius: 8,
          displayColors: isMulti,
          callbacks: isMulti
            ? {
                labelColor: (ctx) => ({
                  borderColor: props.color[ctx.dataIndex],
                  backgroundColor: props.color[ctx.dataIndex],
                }),
              }
            : {},
        },
      },
      scales: {
        x: {
          grid: { display: false, color: gridColor },
          ticks: { color: tickColor },
        },
        y: {
          beginAtZero: true,
          ticks: { precision: 0, color: tickColor },
          grid: { color: gridColor, drawBorder: false },
        },
      },
    },
  })
}

onMounted(() => {
  build()
  observer = new MutationObserver(() => build())
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
})

watch(
  () => [props.labels, props.data, props.label, props.color],
  build,
  { deep: true },
)

onBeforeUnmount(() => {
  chart?.destroy()
  observer?.disconnect()
})
</script>

<template>
  <div class="chart-wrap">
    <canvas ref="canvas" />
  </div>
</template>

<style scoped>
.chart-wrap { position: relative; height: 280px; margin-top: .75rem; }
</style>
