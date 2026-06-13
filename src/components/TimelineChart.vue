<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import * as echarts from 'echarts'
import { BRAND_META, STAGE_META, STORE_COLORS, type Store } from '@/types'
import { useResize } from '@/composables/useResize'
import { useTimelineChart, MAX_SELECTION_MS } from '@/composables/useTimelineChart'
import { useFilterStore } from '@/stores/filterStore'
import { Timer, X } from 'lucide-vue-next'

const props = defineProps<{
  selectedStores: Store[]
}>()

const chartContainer = ref<HTMLDivElement | null>(null)
let chartInstance: echarts.ECharts | null = null

const filterStore = useFilterStore()

const {
  getChartOption,
  handleBrushSelected,
  handleBrushEnd,
  clearSelection,
  selectedRangeLabel,
} = useTimelineChart(() => props.selectedStores)

function initChart() {
  if (!chartContainer.value) return

  chartInstance = echarts.init(chartContainer.value)
  chartInstance.setOption(getChartOption())

  chartInstance.on('brushSelected', (params: any) => {
    if (chartInstance) {
      handleBrushSelected(chartInstance, params)
    }
  })

  chartInstance.on('brushEnd', () => {
    if (chartInstance) {
      handleBrushEnd(chartInstance)
    }
  })
}

function handleResize() {
  chartInstance?.resize()
}

useResize(handleResize, 150)

watch(
  () => [props.selectedStores, filterStore.selectedTimeRange],
  () => {
    if (chartInstance) {
      chartInstance.setOption(getChartOption(), { notMerge: true })
    }
  },
  { deep: true },
)

onMounted(() => {
  initChart()
})

onBeforeUnmount(() => {
  chartInstance?.dispose()
})

function handleClearSelection() {
  clearSelection(chartInstance)
}
</script>

<template>
  <div class="glass-panel rounded-xl p-4 card-glow relative z-10">
    <div class="flex items-center justify-between mb-3">
      <div class="flex items-center gap-2">
        <Timer class="w-5 h-5 text-sky-400" />
        <span class="font-medium text-slate-200">时间轴</span>
        <span class="text-xs text-slate-500">
          （拖拽框选最多 {{ MAX_SELECTION_MS / 60000 }} 分钟区间，点击右上角可清除）
        </span>
      </div>
      <div v-if="selectedRangeLabel" class="flex items-center gap-2">
        <span class="text-sm font-mono text-sky-400">{{ selectedRangeLabel }}</span>
        <button
          @click="handleClearSelection"
          class="p-1 rounded hover:bg-slate-700/50 transition-colors text-slate-400 hover:text-slate-200"
        >
          <X class="w-4 h-4" />
        </button>
      </div>
    </div>

    <div class="flex items-center gap-6 mb-3 flex-wrap">
      <div class="flex items-center gap-2">
        <span class="text-xs text-slate-500">门店:</span>
        <div class="flex items-center gap-4 flex-wrap">
          <div v-for="store in selectedStores" :key="store.id" class="flex items-center gap-1.5">
            <div
              class="w-3 h-3 rounded-full shadow-sm"
              :style="{ backgroundColor: STORE_COLORS[store.id]?.primary || BRAND_META[store.brand].color }"
            ></div>
            <span class="text-xs text-slate-400">{{ store.name }}</span>
          </div>
        </div>
      </div>
      <div class="flex items-center gap-4">
        <div class="flex items-center gap-1.5">
          <div class="w-3 h-3 rounded-full" style="background-color: #38bdf8"></div>
          <span class="text-xs text-slate-400">点单</span>
        </div>
        <div class="flex items-center gap-1.5">
          <div class="w-3 h-3 rounded-full" style="background-color: #f59e0b"></div>
          <span class="text-xs text-slate-400">制作</span>
        </div>
        <div class="flex items-center gap-1.5">
          <div class="w-3 h-3 rounded-full" style="background-color: #10b981"></div>
          <span class="text-xs text-slate-400">交接</span>
        </div>
      </div>
    </div>

    <div ref="chartContainer" class="w-full h-64"></div>
  </div>
</template>