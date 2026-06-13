import type { Store, TimeSample, BacklogOrder, Brand } from '@/types'

export const STORES: Store[] = [
  { id: 'kfc-1', brand: 'kfc', name: '肯德基(浦东张江店)', address: '浦东新区张江路 88 号' },
  { id: 'kfc-2', brand: 'kfc', name: '肯德基(徐汇漕河泾店)', address: '徐汇区漕宝路 1000 号' },
  { id: 'mc-1', brand: 'mc', name: '麦当劳(静安寺店)', address: '静安区南京西路 1788 号' },
  { id: 'mc-2', brand: 'mc', name: '麦当劳(虹桥枢纽店)', address: '闵行区虹桥火车站 B1' },
  { id: 'hls-1', brand: 'hls', name: '华莱士(宝山万达店)', address: '宝山区一二八纪念路 888 号' },
  { id: 'hls-2', brand: 'hls', name: '华莱士(闵行莘庄店)', address: '闵行区莘朱路 200 号' },
]

const BASE_DATE = new Date('2026-06-13T11:00:00+08:00').getTime()
const FIFTEEN_MIN = 15 * 60 * 1000
const TOTAL_SAMPLES = 10

function seededRandom(seed: number) {
  let s = seed
  return () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280
  }
}

function randRange(rand: () => number, min: number, max: number) {
  return Math.round(min + rand() * (max - min))
}

function hashString(str: string): number {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  return Math.abs(hash)
}

function generateTimeSamples(): TimeSample[] {
  const samples: TimeSample[] = []
  const backlogStores = new Set(['kfc-1', 'hls-1'])

  const storeBaseValues: Record<string, { order: number; prep: number; handoff: number }> = {}
  STORES.forEach((store) => {
    const rand = seededRandom(hashString(store.id))
    storeBaseValues[store.id] = {
      order: randRange(rand, 0, 10),
      prep: randRange(rand, 0, 20),
      handoff: randRange(rand, 0, 5),
    }
  })

  for (let i = 0; i < TOTAL_SAMPLES; i++) {
    const timestamp = BASE_DATE + i * FIFTEEN_MIN

    for (const store of STORES) {
      const seed = hashString(store.id + '-' + i)
      const rand = seededRandom(seed)
      const isBacklogStore = backlogStores.has(store.id)
      const isBacklogWindow = isBacklogStore && i >= 3 && i <= 6
      const base = storeBaseValues[store.id]

      let prepMedian: number
      if (isBacklogWindow) {
        prepMedian = randRange(rand, 180 + base.prep, 240 + base.prep)
      } else {
        prepMedian = randRange(rand, 30 + base.prep, 100 + base.prep)
      }

      samples.push({
        timestamp,
        storeId: store.id,
        orderMedian: randRange(rand, 18 + base.order, 45 + base.order),
        prepMedian,
        handoffMedian: randRange(rand, 8 + base.handoff, 25 + base.handoff),
        sampleCount: randRange(rand, 20 + base.order, 80 + base.order),
      })
    }
  }

  return samples
}

export const TIME_SAMPLES: TimeSample[] = generateTimeSamples()

function generateBacklogOrders(storeId: string, startTime: number, endTime: number): BacklogOrder[] {
  const rand = seededRandom(storeId.charCodeAt(0) * 777)
  const brandShort = storeId.startsWith('kfc') ? 'KF' : storeId.startsWith('mc') ? 'MC' : 'HL'
  const dateStr = new Date(startTime).toISOString().slice(0, 10).replace(/-/g, '')
  const count = Math.round(5 + rand() * 10)

  return Array.from({ length: count }, (_, i) => {
    const placedAt = startTime + Math.round(rand() * (endTime - startTime))
    const hm = new Date(placedAt)
    const hmStr = `${String(hm.getHours()).padStart(2, '0')}${String(hm.getMinutes()).padStart(2, '0')}`
    return {
      orderNo: `${brandShort}${dateStr}-${hmStr}-${String(8000 + i).padStart(4, '0')}`,
      lane: ((i % 3) + 1) as 1 | 2 | 3,
      placedAt,
      estimatedWait: randRange(rand, 120, 360),
    }
  })
}

export function getBacklogOrders(storeId: string, startTime: number, endTime: number): BacklogOrder[] {
  return generateBacklogOrders(storeId, startTime, endTime)
}

export function getStoresByBrand(brand?: Brand | Brand[]) {
  if (!brand) return STORES
  const brands = Array.isArray(brand) ? brand : [brand]
  return STORES.filter((s) => brands.includes(s.brand))
}

export const LUNCH_START = BASE_DATE
export const LUNCH_END = BASE_DATE + TOTAL_SAMPLES * FIFTEEN_MIN
