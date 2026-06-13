<script setup lang="ts">
import { computed } from 'vue'
import { useFilterStore } from '@/stores/filterStore'
import { BRAND_META, type Brand, type ExemptionReason } from '@/types'
import { STORES } from '@/mock/data'
import {
  Filter,
  Calendar,
  CloudRain,
  PartyPopper,
  RotateCcw,
  Store as StoreIcon,
  ChevronDown,
} from 'lucide-vue-next'
import { ref } from 'vue'

const store = useFilterStore()
const isMobile = computed(() => window.innerWidth < 768)
const showStoreDropdown = ref(false)

const brandOptions: Brand[] = ['kfc', 'mc', 'hls']
const exemptionOptions: { value: ExemptionReason; label: string; icon: any }[] = [
  { value: 'rain', label: '雨天', icon: CloudRain },
  { value: 'event', label: '周边活动', icon: PartyPopper },
]

const selectedStoreNames = computed(() => {
  const selected = STORES.filter((s) => store.selectedStoreIds.includes(s.id))
  if (selected.length === 0) return '未选择'
  if (selected.length === STORES.length) return '全部门店'
  return `${selected.length} 家门店`
})

function toggleBrand(brand: Brand) {
  store.toggleBrand(brand)
}

function toggleStore(storeId: string) {
  store.toggleStore(storeId)
}

function toggleExemption(reason: ExemptionReason) {
  if (isMobile.value) return
  store.toggleExemptionReason(reason)
}

function resetFilters() {
  store.reset()
  showStoreDropdown.value = false
}

function isAllStoresSelected(brand: Brand) {
  const brandStores = STORES.filter((s) => s.brand === brand)
  return brandStores.every((s) => store.selectedStoreIds.includes(s.id))
}

function isAnyStoreSelected(brand: Brand) {
  const brandStores = STORES.filter((s) => s.brand === brand)
  return brandStores.some((s) => store.selectedStoreIds.includes(s.id))
}

function toggleBrandStores(brand: Brand) {
  const brandStores = STORES.filter((s) => s.brand === brand)
  const allSelected = isAllStoresSelected(brand)
  brandStores.forEach((s) => {
    if (allSelected && store.selectedStoreIds.includes(s.id)) {
      store.selectedStoreIds = store.selectedStoreIds.filter((id) => id !== s.id)
    } else if (!allSelected && !store.selectedStoreIds.includes(s.id)) {
      store.selectedStoreIds.push(s.id)
    }
  })
}
</script>

<template>
  <div class="glass-panel rounded-xl p-4 card-glow relative z-10">
    <div class="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
      <div class="flex flex-wrap items-center gap-4">
        <div class="flex items-center gap-2 text-slate-300">
          <Filter class="w-5 h-5" />
          <span class="font-medium">筛选</span>
        </div>

        <div class="flex items-center gap-2">
          <span class="text-sm text-slate-400">品牌:</span>
          <div class="flex gap-2">
            <button
              v-for="brand in brandOptions"
              :key="brand"
              @click="toggleBrand(brand)"
              :class="[
                'px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 border',
                store.selectedBrands.includes(brand)
                  ? 'text-white border-transparent shadow-lg'
                  : 'bg-transparent text-slate-400 border-slate-600 hover:border-slate-500',
              ]"
              :style="
                store.selectedBrands.includes(brand)
                  ? { backgroundColor: BRAND_META[brand].color }
                  : {}
              "
            >
              {{ BRAND_META[brand].label }}
            </button>
          </div>
        </div>

        <div class="relative">
          <button
            @click="showStoreDropdown = !showStoreDropdown"
            class="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-700/50 border border-slate-600 hover:border-slate-500 transition-colors text-sm"
          >
            <StoreIcon class="w-4 h-4" />
            <span>{{ selectedStoreNames }}</span>
            <ChevronDown
              class="w-4 h-4 transition-transform"
              :class="{ 'rotate-180': showStoreDropdown }"
            />
          </button>

          <div
            v-if="showStoreDropdown"
            class="absolute top-full left-0 mt-2 w-80 bg-slate-800 rounded-xl border border-slate-600 shadow-2xl z-50 overflow-hidden animate-fade-in"
          >
            <div class="p-3 border-b border-slate-700">
              <span class="text-sm font-medium text-slate-300">选择门店</span>
            </div>
            <div class="max-h-80 overflow-y-auto scrollbar-thin">
              <div v-for="brand in brandOptions" :key="brand" class="p-2">
                <button
                  @click="toggleBrandStores(brand)"
                  class="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-700/50 transition-colors"
                >
                  <div
                    class="w-4 h-4 rounded border-2 flex items-center justify-center transition-colors"
                    :class="[
                      isAllStoresSelected(brand)
                        ? 'border-transparent'
                        : isAnyStoreSelected(brand)
                          ? 'border-transparent bg-slate-600'
                          : 'border-slate-500',
                    ]"
                    :style="
                      isAllStoresSelected(brand) || isAnyStoreSelected(brand)
                        ? { backgroundColor: BRAND_META[brand].color }
                        : {}
                    "
                  >
                    <svg
                      v-if="isAllStoresSelected(brand)"
                      class="w-3 h-3 text-white"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="3"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    <div
                      v-else-if="isAnyStoreSelected(brand)"
                      class="w-2 h-0.5 bg-white"
                    ></div>
                  </div>
                  <span class="text-sm font-medium" :style="{ color: BRAND_META[brand].color }">
                    {{ BRAND_META[brand].label }} (全选)
                  </span>
                </button>
                <div class="ml-4 space-y-1">
                  <button
                    v-for="s in STORES.filter((st) => st.brand === brand)"
                    :key="s.id"
                    @click="toggleStore(s.id)"
                    class="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-700/50 transition-colors text-left"
                  >
                    <div
                      class="w-4 h-4 rounded border-2 flex items-center justify-center transition-colors"
                      :class="[
                        store.selectedStoreIds.includes(s.id)
                          ? 'border-transparent'
                          : 'border-slate-500',
                      ]"
                      :style="
                        store.selectedStoreIds.includes(s.id)
                          ? { backgroundColor: BRAND_META[brand].color }
                          : {}
                      "
                    >
                      <svg
                        v-if="store.selectedStoreIds.includes(s.id)"
                        class="w-3 h-3 text-white"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          stroke-width="3"
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    </div>
                    <div>
                      <div class="text-sm text-slate-200">{{ s.name }}</div>
                      <div class="text-xs text-slate-500">{{ s.address }}</div>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="flex items-center gap-2">
          <Calendar class="w-4 h-4 text-slate-400" />
          <input
            type="date"
            :value="store.selectedDate"
            @change="(e) => store.setDate((e.target as HTMLInputElement).value)"
            class="bg-slate-700/50 border border-slate-600 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-sky-500 transition-colors"
          />
        </div>
      </div>

      <div class="flex items-center gap-4">
        <div v-if="!isMobile" class="flex items-center gap-2">
          <span class="text-sm text-slate-400">免责:</span>
          <div class="flex gap-2">
            <button
              v-for="opt in exemptionOptions"
              :key="opt.value"
              @click="toggleExemption(opt.value)"
              :class="[
                'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 border',
                store.exemptionReasons.includes(opt.value)
                  ? 'bg-amber-500/20 text-amber-400 border-amber-500/50'
                  : 'bg-transparent text-slate-400 border-slate-600 hover:border-slate-500',
              ]"
            >
              <component :is="opt.icon" class="w-4 h-4" />
              {{ opt.label }}
            </button>
          </div>
        </div>

        <button
          @click="resetFilters"
          class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm text-slate-400 hover:text-slate-200 hover:bg-slate-700/50 transition-colors"
        >
          <RotateCcw class="w-4 h-4" />
          重置
        </button>
      </div>
    </div>

    <div
      v-if="showStoreDropdown"
      @click="showStoreDropdown = false"
      class="fixed inset-0 z-40"
    ></div>
  </div>
</template>
