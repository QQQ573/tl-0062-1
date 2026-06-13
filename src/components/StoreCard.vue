<script setup lang="ts">
import { computed, ref } from 'vue'
import { useFilterStore } from '@/stores/filterStore'
import { BRAND_META, STAGE_META, STORE_COLORS, type Store, type StoreStats, type StageKey } from '@/types'
import { formatDuration, formatTime } from '@/utils/stats'
import { getBacklogOrders } from '@/mock/data'
import { AlertTriangle, MapPin, Clock, Users, X, ChevronRight } from 'lucide-vue-next'

const props = defineProps<{
  store: Store
  stats: StoreStats
}>()

const emit = defineEmits<{
  showBacklog: [storeId: string, startTime: number, endTime: number]
}>()

const filterStore = useFilterStore()
const hoveredStage = ref<StageKey | null>(null)

const brandMeta = computed(() => BRAND_META[props.store.brand])
const storeColor = computed(() => STORE_COLORS[props.store.id]?.primary || brandMeta.value.color)
const storeAccent = computed(() => STORE_COLORS[props.store.id]?.secondary || brandMeta.value.color)
const isExempt = computed(() => filterStore.isStoreExempt(props.store.id))
const showBacklogBadge = computed(() => props.stats.hasBacklog && !isExempt.value)
const showGrayedBadge = computed(() => props.stats.hasBacklog && isExempt.value)

const stages: StageKey[] = ['order', 'prep', 'handoff']

const totalTime = computed(() => {
  return props.stats.orderMedian + props.stats.prepMedian + props.stats.handoffMedian
})

const stagePercentages = computed(() => {
  const total = totalTime.value || 1
  return {
    order: (props.stats.orderMedian / total) * 100,
    prep: (props.stats.prepMedian / total) * 100,
    handoff: (props.stats.handoffMedian / total) * 100,
  }
})

const backlogTimeRange = computed(() => {
  if (props.stats.backlogSamples.length === 0) return null
  const sorted = [...props.stats.backlogSamples].sort((a, b) => a - b)
  return [sorted[0], sorted[sorted.length - 1]] as [number, number]
})

function handleBadgeClick() {
  if (backlogTimeRange.value) {
    emit('showBacklog', props.store.id, backlogTimeRange.value[0], backlogTimeRange.value[1])
  }
}

function getStageValue(stage: StageKey): number {
  switch (stage) {
    case 'order':
      return props.stats.orderMedian
    case 'prep':
      return props.stats.prepMedian
    case 'handoff':
      return props.stats.handoffMedian
  }
}
</script>

<template>
  <div
    class="glass-panel rounded-xl p-5 card-glow relative overflow-hidden transition-all duration-300 hover:scale-[1.02] animate-float-up"
    :style="{ animationDelay: `${Math.random() * 0.2}s` }"
  >
    <div
      v-if="showBacklogBadge"
      @click="handleBadgeClick"
      class="absolute top-0 right-0 w-16 h-16 cursor-pointer group"
    >
      <div
        class="absolute top-0 right-0 w-0 h-0 animate-pulse-badge"
        style="
          border-top: 64px solid #ef4444;
          border-left: 64px solid transparent;
        "
      ></div>
      <div
        class="absolute top-1 right-1 transform rotate-45 text-white font-bold text-xs flex items-center gap-0.5"
      >
        <AlertTriangle class="w-3.5 h-3.5" />
        <span>积压</span>
      </div>
    </div>

    <div
      v-if="showGrayedBadge"
      class="absolute top-0 right-0 w-16 h-16 cursor-not-allowed"
      title="已标记免责"
    >
      <div
        class="absolute top-0 right-0 w-0 h-0"
        style="
          border-top: 64px solid #6b7280;
          border-left: 64px solid transparent;
          opacity: 0.6;
        "
      ></div>
      <div
        class="absolute top-1 right-1 transform rotate-45 text-white/80 font-bold text-xs flex items-center gap-0.5"
      >
        <AlertTriangle class="w-3.5 h-3.5" />
        <span>免责</span>
      </div>
    </div>

    <div class="mb-4 pr-8">
      <div class="flex items-center gap-2 mb-1">
        <div
          class="w-3 h-3 rounded-full shadow-sm"
          :style="{ backgroundColor: storeColor }"
        ></div>
        <span class="text-xs font-medium px-2 py-0.5 rounded-full" :style="{
          backgroundColor: `${storeColor}20`,
          color: storeColor
        }">
          {{ brandMeta.label }} · {{ store.id.split('-')[1] }}号店
        </span>
      </div>
      <h3 class="text-lg font-bold text-white mb-1">{{ store.name }}</h3>
      <div class="flex items-center gap-1 text-sm text-slate-400">
        <MapPin class="w-3.5 h-3.5" />
        <span class="truncate">{{ store.address }}</span>
      </div>
    </div>

    <div class="space-y-4">
      <div
        v-for="stage in stages"
        :key="stage"
        class="relative group"
        @mouseenter="hoveredStage = stage"
        @mouseleave="hoveredStage = null"
      >
        <div class="flex items-center justify-between mb-1.5">
          <span class="text-sm font-medium" :style="{ color: STAGE_META[stage].color }">
            {{ STAGE_META[stage].label }}
          </span>
          <span class="text-sm font-mono text-slate-300">
            {{ formatDuration(getStageValue(stage)) }}
          </span>
        </div>

        <div class="relative h-8 bg-slate-700/50 rounded-lg overflow-hidden">
          <div
            class="absolute inset-y-0 left-0 rounded-lg transition-all duration-500 ease-out"
            :style="{
              width: `${stagePercentages[stage]}%`,
              backgroundColor: STAGE_META[stage].color,
              boxShadow: `0 0 20px ${STAGE_META[stage].color}40`,
            }"
          >
            <div class="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent"></div>
          </div>

          <div
            class="absolute inset-0 flex items-center justify-center"
            :class="{ 'opacity-0 group-hover:opacity-100': hoveredStage !== stage }"
          >
            <span class="text-xs font-mono text-white/90 font-medium px-2 py-0.5 rounded bg-black/30 backdrop-blur-sm">
              {{ stagePercentages[stage].toFixed(1) }}%
            </span>
          </div>
        </div>

        <div
          v-if="hoveredStage === stage"
          class="absolute bottom-full left-0 mb-2 z-20 animate-fade-in"
        >
          <div class="bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 shadow-xl">
            <div class="flex items-center gap-4 text-sm">
              <div class="flex items-center gap-1.5">
                <Clock class="w-4 h-4 text-slate-400" />
                <span class="text-slate-300">中位数:</span>
                <span class="font-mono font-bold text-white">{{ getStageValue(stage) }}s</span>
              </div>
              <div class="flex items-center gap-1.5">
                <Users class="w-4 h-4 text-slate-400" />
                <span class="text-slate-300">样本量:</span>
                <span class="font-mono font-bold text-white">{{ stats.sampleCount }}</span>
              </div>
            </div>
            <div class="absolute -bottom-2 left-6 w-0 h-0 border-l-8 border-r-8 border-t-8 border-l-transparent border-r-transparent border-t-slate-600"></div>
          </div>
        </div>
      </div>
    </div>

    <div class="mt-4 pt-4 border-t border-slate-700/50">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-2">
          <Clock class="w-4 h-4 text-slate-400" />
          <span class="text-sm text-slate-400">总耗时</span>
        </div>
        <span class="text-xl font-mono font-bold text-white">
          {{ formatDuration(totalTime) }}
        </span>
      </div>
    </div>

    <div
      v-if="stats.hasBacklog && backlogTimeRange"
      class="mt-3 flex items-center gap-2 text-xs"
      :class="isExempt ? 'text-slate-500' : 'text-amber-400'"
    >
      <AlertTriangle class="w-3.5 h-3.5" />
      <span>
        积压时段: {{ formatTime(backlogTimeRange[0]) }} - {{ formatTime(backlogTimeRange[1]) }}
      </span>
    </div>
  </div>
</template>
