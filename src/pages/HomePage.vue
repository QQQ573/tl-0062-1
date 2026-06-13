<script setup lang="ts">
import { ref, computed } from 'vue'
import { useFilterStore } from '@/stores/filterStore'
import { STORES, TIME_SAMPLES } from '@/mock/data'
import { computeStoreStats } from '@/utils/stats'
import FilterBar from '@/components/FilterBar.vue'
import StoreCard from '@/components/StoreCard.vue'
import TimelineChart from '@/components/TimelineChart.vue'
import BacklogModal from '@/components/BacklogModal.vue'
import { STORE_COLORS } from '@/types'
import { Store as StoreIcon, Activity, Clock } from 'lucide-vue-next'

const filterStore = useFilterStore()

const backlogModal = ref({
  visible: false,
  storeId: '',
  startTime: 0,
  endTime: 0,
})

const storeStatsList = computed(() => {
  return filterStore.filteredStores.map((store) => {
    return computeStoreStats(
      store.id,
      filterStore.filteredSamples,
      TIME_SAMPLES,
      STORES,
      filterStore.effectiveTimeRange,
    )
  })
})

const storeWithStats = computed(() => {
  return filterStore.filteredStores.map((store) => {
    const stats = storeStatsList.value.find((s) => s.storeId === store.id)
    return { store, stats }
  })
})

const backlogCount = computed(() => {
  return storeStatsList.value.filter((s) => s.hasBacklog && !filterStore.isStoreExempt(s.storeId)).length
})

const exemptedCount = computed(() => {
  return storeStatsList.value.filter((s) => s.hasBacklog && filterStore.isStoreExempt(s.storeId)).length
})

function handleShowBacklog(storeId: string, startTime: number, endTime: number) {
  backlogModal.value = {
    visible: true,
    storeId,
    startTime,
    endTime,
  }
}

function handleCloseBacklog() {
  backlogModal.value.visible = false
}
</script>

<template>
  <div class="min-h-screen relative z-10">
    <header class="pt-6 pb-4 px-4 lg:px-8">
      <div class="max-w-7xl mx-auto">
        <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-sky-500/30">
              <Activity class="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 class="text-2xl lg:text-3xl font-bold text-white tracking-tight">
                得来速运营监控大屏
              </h1>
              <p class="text-sm text-slate-400">
                华东加盟督导辖区 · 午餐高峰时段实时监控
              </p>
            </div>
          </div>

          <div class="flex items-center gap-6">
            <div class="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800/50 border border-slate-700/50">
              <StoreIcon class="w-4 h-4 text-slate-400" />
              <span class="text-sm text-slate-400">监控门店:</span>
              <span class="font-mono font-bold text-white">{{ filterStore.filteredStores.length }}</span>
              <span class="text-sm text-slate-500">/ 6</span>
            </div>

            <div class="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800/50 border border-slate-700/50">
              <Clock class="w-4 h-4 text-slate-400" />
              <span class="text-sm text-slate-400">采样区间:</span>
              <span class="font-mono font-bold text-sky-400">15min</span>
            </div>

            <div
              v-if="backlogCount > 0"
              class="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/10 border border-red-500/30 animate-pulse-slow"
            >
              <div class="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
              <span class="text-sm font-medium text-red-400">
                {{ backlogCount }} 家后厨积压
              </span>
            </div>

            <div
              v-if="exemptedCount > 0"
              class="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-700/50 border border-slate-600/50"
            >
              <span class="text-sm font-medium text-slate-400">
                {{ exemptedCount }} 家已免责
              </span>
            </div>
          </div>
        </div>
      </div>
    </header>

    <main class="px-4 lg:px-8 pb-8">
      <div class="max-w-7xl mx-auto space-y-6">
        <FilterBar />

        <div
          v-if="storeWithStats.length > 0"
          class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          <div v-for="{ store, stats } in storeWithStats" :key="store.id">
            <StoreCard
              v-if="stats"
              :store="store"
              :stats="stats"
              @show-backlog="handleShowBacklog"
            />
          </div>
        </div>

        <div
          v-else
          class="glass-panel rounded-xl p-12 text-center"
        >
          <StoreIcon class="w-16 h-16 mx-auto text-slate-600 mb-4" />
          <h3 class="text-xl font-medium text-slate-400 mb-2">暂无可显示的门店</h3>
          <p class="text-slate-500">请在上方筛选器中选择品牌或门店</p>
        </div>

        <TimelineChart :selected-stores="filterStore.filteredStores" />
      </div>
    </main>

    <footer class="px-4 lg:px-8 pb-6">
      <div class="max-w-7xl mx-auto">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-2 text-xs text-slate-500">
          <p>数据更新时间: {{ new Date().toLocaleString('zh-CN') }}</p>
          <p class="hidden md:block">© 2026 华东加盟运营部 · 数据仅供内部监控使用</p>
          <p class="md:hidden">© 2026 华东加盟运营部</p>
        </div>
      </div>
    </footer>

    <BacklogModal
      :visible="backlogModal.visible"
      :store-id="backlogModal.storeId"
      :start-time="backlogModal.startTime"
      :end-time="backlogModal.endTime"
      @close="handleCloseBacklog"
    />
  </div>
</template>
