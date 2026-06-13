<script setup lang="ts">
import { computed } from 'vue'
import { BRAND_META, type BacklogOrder } from '@/types'
import { getBacklogOrders, STORES } from '@/mock/data'
import { formatTime, formatDuration } from '@/utils/stats'
import { X, AlertTriangle, Clock, Hash, Navigation, FileText } from 'lucide-vue-next'

const props = defineProps<{
  storeId: string
  startTime: number
  endTime: number
  visible: boolean
}>()

const emit = defineEmits<{
  close: []
}>()

const store = computed(() => STORES.find((s) => s.id === props.storeId))
const brandMeta = computed(() => (props.storeId.startsWith('kfc') ? BRAND_META.kfc : props.storeId.startsWith('mc') ? BRAND_META.mc : BRAND_META.hls))

const orders = computed<BacklogOrder[]>(() => {
  if (!props.visible) return []
  return getBacklogOrders(props.storeId, props.startTime, props.endTime)
})

function handleClose() {
  emit('close')
}

function handleOverlayClick(e: MouseEvent) {
  if (e.target === e.currentTarget) {
    handleClose()
  }
}
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="visible"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
        @click="handleOverlayClick"
      >
        <div class="absolute inset-0 bg-black/60 backdrop-blur-sm"></div>

        <div
          class="relative w-full max-w-2xl max-h-[80vh] glass-panel rounded-2xl shadow-2xl overflow-hidden animate-modal-in"
        >
          <div
            class="px-6 py-4 border-b border-slate-700/50 flex items-center justify-between"
            :style="{ borderColor: `${brandMeta.color}30` }"
          >
            <div class="flex items-center gap-3">
              <div
                class="w-10 h-10 rounded-xl flex items-center justify-center"
                :style="{ backgroundColor: `${brandMeta.color}20` }"
              >
                <AlertTriangle class="w-5 h-5" :style="{ color: brandMeta.color }" />
              </div>
              <div>
                <h3 class="text-lg font-bold text-white">{{ store?.name }}</h3>
                <p class="text-sm text-slate-400">
                  后厨积压时段 · {{ formatTime(startTime) }} - {{ formatTime(endTime) }}
                </p>
              </div>
            </div>
            <button
              @click="handleClose"
              class="p-2 rounded-lg hover:bg-slate-700/50 transition-colors text-slate-400 hover:text-white"
            >
              <X class="w-5 h-5" />
            </button>
          </div>

          <div class="px-6 py-3 bg-slate-800/30 border-b border-slate-700/50">
            <div class="flex items-center gap-6 text-sm">
              <div class="flex items-center gap-2">
                <FileText class="w-4 h-4 text-slate-400" />
                <span class="text-slate-400">未完成订单:</span>
                <span class="font-mono font-bold text-amber-400">{{ orders.length }} 单</span>
              </div>
              <div class="flex items-center gap-2">
                <Navigation class="w-4 h-4 text-slate-400" />
                <span class="text-slate-400">涉及车道:</span>
                <span class="font-mono font-bold text-sky-400">1 / 2 / 3 号</span>
              </div>
            </div>
          </div>

          <div class="overflow-y-auto max-h-[50vh] scrollbar-thin">
            <table class="w-full">
              <thead class="sticky top-0 bg-slate-800/90 backdrop-blur-sm z-10">
                <tr class="text-left text-xs text-slate-400 border-b border-slate-700/50">
                  <th class="px-6 py-3 font-medium">
                    <div class="flex items-center gap-1.5">
                      <Hash class="w-3.5 h-3.5" />
                      订单号
                    </div>
                  </th>
                  <th class="px-4 py-3 font-medium">
                    <div class="flex items-center gap-1.5">
                      <Navigation class="w-3.5 h-3.5" />
                      车道
                    </div>
                  </th>
                  <th class="px-4 py-3 font-medium">
                    <div class="flex items-center gap-1.5">
                      <Clock class="w-3.5 h-3.5" />
                      下单时间
                    </div>
                  </th>
                  <th class="px-6 py-3 font-medium text-right">
                    <div class="flex items-center gap-1.5 justify-end">
                      <AlertTriangle class="w-3.5 h-3.5" />
                      预计等待
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="(order, idx) in orders"
                  :key="order.orderNo"
                  class="border-b border-slate-700/30 hover:bg-slate-700/20 transition-colors"
                >
                  <td class="px-6 py-3">
                    <span class="font-mono text-sm text-white">{{ order.orderNo }}</span>
                  </td>
                  <td class="px-4 py-3">
                    <span
                      class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
                      :class="[
                        order.lane === 1
                          ? 'bg-sky-500/20 text-sky-400'
                          : order.lane === 2
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : 'bg-amber-500/20 text-amber-400',
                      ]"
                    >
                      {{ order.lane }} 号
                    </span>
                  </td>
                  <td class="px-4 py-3">
                    <span class="font-mono text-sm text-slate-300">
                      {{ formatTime(order.placedAt) }}
                    </span>
                  </td>
                  <td class="px-6 py-3 text-right">
                    <span
                      class="font-mono text-sm font-medium"
                      :class="
                        order.estimatedWait > 240
                          ? 'text-red-400'
                          : order.estimatedWait > 180
                            ? 'text-amber-400'
                            : 'text-sky-400'
                      "
                    >
                      {{ formatDuration(order.estimatedWait) }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="px-6 py-3 bg-slate-800/30 border-t border-slate-700/50">
            <p class="text-xs text-slate-500 text-center">
              以上为模拟数据，仅作演示用途。实际订单数据请对接后厨管理系统。
            </p>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: all 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .animate-modal-in,
.modal-leave-to .animate-modal-in {
  transform: scale(0.95) translateY(20px);
  opacity: 0;
}

.animate-modal-in {
  animation: modalIn 0.3s ease-out;
}

@keyframes modalIn {
  from {
    transform: scale(0.95) translateY(20px);
    opacity: 0;
  }
  to {
    transform: scale(1) translateY(0);
    opacity: 1;
  }
}
</style>
