import type { TimeSample, Store, StoreStats, Brand } from '@/types'

function median(values: number[]): number {
  if (values.length === 0) return 0
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
}

function detectBacklog(
  storeId: string,
  samples: TimeSample[],
  allSamples: TimeSample[],
  stores: Store[],
): { hasBacklog: boolean; backlogSamples: number[] } {
  const store = stores.find((s) => s.id === storeId)
  if (!store) return { hasBacklog: false, backlogSamples: [] }

  const sameBrandStores = stores.filter((s) => s.brand === store.brand && s.id !== storeId)
  const sameBrandIds = sameBrandStores.map((s) => s.id)

  const sortedTimestamps = Array.from(new Set(samples.map((s) => s.timestamp))).sort((a, b) => a - b)

  const backlogTimestamps: number[] = []

  for (let i = 2; i < sortedTimestamps.length; i++) {
    const t1 = sortedTimestamps[i - 2]
    const t2 = sortedTimestamps[i - 1]
    const t3 = sortedTimestamps[i]

    const consecutive = [t1, t2, t3].every((ts) => {
      const storeSample = samples.find((s) => s.storeId === storeId && s.timestamp === ts)
      const otherSamples = allSamples.filter(
        (s) => sameBrandIds.includes(s.storeId) && s.timestamp === ts,
      )
      if (!storeSample || otherSamples.length === 0) return false

      const otherAvg = otherSamples.reduce((sum, s) => sum + s.prepMedian, 0) / otherSamples.length
      return storeSample.prepMedian > otherAvg * 1.6
    })

    if (consecutive) {
      if (!backlogTimestamps.includes(t1)) backlogTimestamps.push(t1)
      if (!backlogTimestamps.includes(t2)) backlogTimestamps.push(t2)
      if (!backlogTimestamps.includes(t3)) backlogTimestamps.push(t3)
    }
  }

  return {
    hasBacklog: backlogTimestamps.length > 0,
    backlogSamples: backlogTimestamps,
  }
}

export function computeStoreStats(
  storeId: string,
  samples: TimeSample[],
  allSamples: TimeSample[],
  stores: Store[],
  timeRange?: [number, number],
): StoreStats {
  let filtered = samples.filter((s) => s.storeId === storeId)
  if (timeRange) {
    filtered = filtered.filter((s) => s.timestamp >= timeRange[0] && s.timestamp <= timeRange[1])
  }

  const orderValues = filtered.map((s) => s.orderMedian)
  const prepValues = filtered.map((s) => s.prepMedian)
  const handoffValues = filtered.map((s) => s.handoffMedian)
  const totalCount = filtered.reduce((sum, s) => sum + s.sampleCount, 0)

  const { hasBacklog, backlogSamples } = detectBacklog(storeId, filtered, allSamples, stores)

  return {
    storeId,
    orderMedian: median(orderValues),
    prepMedian: median(prepValues),
    handoffMedian: median(handoffValues),
    sampleCount: totalCount,
    hasBacklog,
    backlogSamples,
  }
}

export function formatTime(ts: number): string {
  const d = new Date(ts)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

export function formatDuration(sec: number): string {
  if (sec < 60) return `${sec}s`
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return s > 0 ? `${m}m${s}s` : `${m}m`
}

export function getBrandStores(stores: Store[], brand: Brand): Store[] {
  return stores.filter((s) => s.brand === brand)
}
