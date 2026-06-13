import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Brand, ExemptionReason } from '@/types'
import { STORES, TIME_SAMPLES, LUNCH_START, LUNCH_END } from '@/mock/data'

export const useFilterStore = defineStore('filter', () => {
  const selectedBrands = ref<Brand[]>(['kfc', 'mc', 'hls'])
  const selectedStoreIds = ref<string[]>(STORES.map((s) => s.id))
  const selectedDate = ref<string>('2026-06-13')
  const selectedTimeRange = ref<[number, number] | null>(null)
  const exemptionReasons = ref<ExemptionReason[]>([])
  const exemptedStoreIds = ref<Set<string>>(new Set())

  const filteredStores = computed(() => {
    return STORES.filter(
      (s) => selectedBrands.value.includes(s.brand) && selectedStoreIds.value.includes(s.id),
    )
  })

  const filteredSamples = computed(() => {
    const range = selectedTimeRange.value || [LUNCH_START, LUNCH_END]
    return TIME_SAMPLES.filter(
      (s) =>
        selectedStoreIds.value.includes(s.storeId) &&
        s.timestamp >= range[0] &&
        s.timestamp <= range[1],
    )
  })

  const effectiveTimeRange = computed<[number, number]>(() => {
    return selectedTimeRange.value || [LUNCH_START, LUNCH_END]
  })

  function toggleBrand(brand: Brand) {
    const idx = selectedBrands.value.indexOf(brand)
    if (idx > -1) {
      selectedBrands.value.splice(idx, 1)
      selectedStoreIds.value = selectedStoreIds.value.filter(
        (id) => !STORES.find((s) => s.id === id && s.brand === brand),
      )
    } else {
      selectedBrands.value.push(brand)
      const brandStores = STORES.filter((s) => s.brand === brand).map((s) => s.id)
      for (const id of brandStores) {
        if (!selectedStoreIds.value.includes(id)) selectedStoreIds.value.push(id)
      }
    }
  }

  function toggleStore(storeId: string) {
    const idx = selectedStoreIds.value.indexOf(storeId)
    if (idx > -1) {
      selectedStoreIds.value.splice(idx, 1)
    } else {
      selectedStoreIds.value.push(storeId)
    }
  }

  function setDate(date: string) {
    selectedDate.value = date
  }

  function setTimeRange(range: [number, number] | null) {
    selectedTimeRange.value = range
  }

  function toggleExemptionReason(reason: ExemptionReason) {
    const idx = exemptionReasons.value.indexOf(reason)
    if (idx > -1) {
      exemptionReasons.value.splice(idx, 1)
    } else {
      exemptionReasons.value.push(reason)
    }
  }

  function markStoreExempt(storeId: string) {
    exemptedStoreIds.value.add(storeId)
  }

  function isStoreExempt(storeId: string): boolean {
    return exemptedStoreIds.value.has(storeId) || exemptionReasons.value.length > 0
  }

  function reset() {
    selectedBrands.value = ['kfc', 'mc', 'hls']
    selectedStoreIds.value = STORES.map((s) => s.id)
    selectedDate.value = '2026-06-13'
    selectedTimeRange.value = null
    exemptionReasons.value = []
    exemptedStoreIds.value = new Set()
  }

  return {
    selectedBrands,
    selectedStoreIds,
    selectedDate,
    selectedTimeRange,
    exemptionReasons,
    exemptedStoreIds,
    filteredStores,
    filteredSamples,
    effectiveTimeRange,
    toggleBrand,
    toggleStore,
    setDate,
    setTimeRange,
    toggleExemptionReason,
    markStoreExempt,
    isStoreExempt,
    reset,
  }
})
