export type Brand = 'kfc' | 'mc' | 'hls'

export type ExemptionReason = 'rain' | 'event'

export interface Store {
  id: string
  brand: Brand
  name: string
  address: string
}

export interface TimeSample {
  timestamp: number
  storeId: string
  orderMedian: number
  prepMedian: number
  handoffMedian: number
  sampleCount: number
}

export interface BacklogOrder {
  orderNo: string
  lane: 1 | 2 | 3
  placedAt: number
  estimatedWait: number
}

export interface Exemption {
  id: string
  storeId: string
  startTime: number
  endTime: number
  reason: ExemptionReason
  createdAt: number
}

export interface StoreStats {
  storeId: string
  orderMedian: number
  prepMedian: number
  handoffMedian: number
  sampleCount: number
  hasBacklog: boolean
  backlogSamples: number[]
}

export type StageKey = 'order' | 'prep' | 'handoff'

export const STAGE_META: Record<StageKey, { label: string; color: string }> = {
  order: { label: '点单耗时', color: '#38bdf8' },
  prep: { label: '制作等待', color: '#f59e0b' },
  handoff: { label: '窗口交接', color: '#10b981' },
}

export const BRAND_META: Record<Brand, { label: string; color: string; short: string }> = {
  kfc: { label: '肯德基', color: '#E4002B', short: 'KF' },
  mc: { label: '麦当劳', color: '#FFC72C', short: 'MC' },
  hls: { label: '华莱士', color: '#FF6B00', short: 'HL' },
}
