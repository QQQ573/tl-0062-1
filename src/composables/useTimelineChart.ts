import { computed } from 'vue'
import * as echarts from 'echarts'
import { useFilterStore } from '@/stores/filterStore'
import { TIME_SAMPLES, STORES } from '@/mock/data'
import { BRAND_META, STAGE_META, STORE_COLORS, type Store } from '@/types'
import { formatTime } from '@/utils/stats'

export const MAX_SELECTION_MS = 90 * 60 * 1000

export function useTimelineChart(selectedStores: () => Store[]) {
  const filterStore = useFilterStore()

  const timestamps = computed(() => {
    return Array.from(new Set(TIME_SAMPLES.map((s) => s.timestamp))).sort((a, b) => a - b)
  })

  const xAxisData = computed(() => {
    return timestamps.value.map((ts) => formatTime(ts))
  })

  function createSeries(): echarts.SeriesOption[] {
    const series: echarts.SeriesOption[] = []

    selectedStores().forEach((store) => {
      const brandColor = BRAND_META[store.brand].color
      const storeColor = STORE_COLORS[store.id]?.primary || brandColor
      const storeAccent = STORE_COLORS[store.id]?.secondary || brandColor
      const storeSamples = TIME_SAMPLES.filter((s) => s.storeId === store.id)

      const orderData = timestamps.value.map((ts) => {
        const sample = storeSamples.find((s) => s.timestamp === ts)
        return sample ? sample.orderMedian : null
      })

      const prepData = timestamps.value.map((ts) => {
        const sample = storeSamples.find((s) => s.timestamp === ts)
        return sample ? sample.prepMedian : null
      })

      const handoffData = timestamps.value.map((ts) => {
        const sample = storeSamples.find((s) => s.timestamp === ts)
        return sample ? sample.handoffMedian : null
      })

      series.push(
        {
          name: `${store.name} - 点单`,
          type: 'line',
          stack: store.id,
          data: orderData,
          smooth: true,
          lineStyle: { width: 0 },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: `${STAGE_META.order.color}80` },
              { offset: 1, color: `${STAGE_META.order.color}20` },
            ]),
          },
          itemStyle: { color: STAGE_META.order.color },
          emphasis: { disabled: true },
        },
        {
          name: `${store.name} - 制作`,
          type: 'line',
          stack: store.id,
          data: prepData,
          smooth: true,
          lineStyle: { width: 0 },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: `${STAGE_META.prep.color}80` },
              { offset: 1, color: `${STAGE_META.prep.color}20` },
            ]),
          },
          itemStyle: { color: STAGE_META.prep.color },
          emphasis: { disabled: true },
        },
        {
          name: `${store.name} - 交接`,
          type: 'line',
          stack: store.id,
          data: handoffData,
          smooth: true,
          lineStyle: { width: 3, color: storeColor, shadowBlur: 10, shadowColor: `${storeColor}80` },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: `${storeAccent}60` },
              { offset: 1, color: `${storeColor}15` },
            ]),
          },
          itemStyle: { color: storeColor },
          emphasis: { focus: 'series' },
        },
      )
    })

    return series
  }

  function createBrushAreas(): any[] {
    const brushAreas: any[] = []
    if (filterStore.selectedTimeRange) {
      const [start, end] = filterStore.selectedTimeRange
      const startIdx = timestamps.value.findIndex((ts) => ts >= start)
      const endIdx = [...timestamps.value].reverse().findIndex((ts) => ts <= end)
      const actualEndIdx = endIdx >= 0 ? timestamps.value.length - 1 - endIdx : -1
      if (startIdx >= 0 && actualEndIdx >= 0) {
        brushAreas.push({
          brushType: 'lineX',
          coordRange: [startIdx, actualEndIdx],
          xAxisIndex: 0,
          style: {
            fill: 'rgba(56, 189, 248, 0.15)',
            stroke: '#38bdf8',
            lineWidth: 2,
          } as any,
        })
      }
    }
    return brushAreas
  }

  function createTooltipFormatter() {
    return (params: any) => {
      if (!Array.isArray(params) || params.length === 0) return ''
      const timeLabel = params[0].axisValue
      let html = `<div class="font-medium mb-2">${timeLabel}</div>`

      const grouped = new Map<string, any[]>()
      params.forEach((p: any) => {
        const storeName = p.seriesName.split(' - ')[0]
        if (!grouped.has(storeName)) grouped.set(storeName, [])
        grouped.get(storeName)!.push(p)
      })

      grouped.forEach((values, storeName) => {
        const store = STORES.find((s) => s.name === storeName)
        const storeColor = store ? (STORE_COLORS[store.id]?.primary || BRAND_META[store.brand].color) : '#94a3b8'
        const total = values.reduce((sum, v) => sum + (v.value || 0), 0)
        html += `<div class="mt-2 pt-2 border-t border-slate-700">`
        html += `<div style="color: ${storeColor}" class="font-medium mb-1">${storeName} (总 ${total}s)</div>`
        values.forEach((v) => {
          const stage = v.seriesName.split(' - ')[1]
          const stageMeta = stage === '点单' ? STAGE_META.order : stage === '制作' ? STAGE_META.prep : STAGE_META.handoff
          html += `<div class="flex items-center gap-2 text-xs">`
          html += `<span style="color: ${stageMeta.color}">● ${stage}:</span>`
          html += `<span class="font-mono">${v.value || '-'}s</span>`
          html += `</div>`
        })
        html += `</div>`
      })

      return html
    }
  }

  function getChartOption(): echarts.EChartsOption {
    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(15, 23, 42, 0.95)',
        borderColor: 'rgba(148, 163, 184, 0.3)',
        borderWidth: 1,
        textStyle: { color: '#e2e8f0', fontSize: 12 },
        axisPointer: {
          type: 'cross',
          lineStyle: { color: 'rgba(148, 163, 184, 0.5)' },
          crossStyle: { color: 'rgba(148, 163, 184, 0.5)' },
        },
        formatter: createTooltipFormatter(),
      },
      grid: {
        left: '3%',
        right: '3%',
        top: '10%',
        bottom: '15%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: xAxisData.value,
        boundaryGap: false,
        axisLine: { lineStyle: { color: 'rgba(148, 163, 184, 0.3)' } },
        axisLabel: {
          color: '#94a3b8',
          fontSize: 11,
          fontFamily: 'JetBrains Mono, monospace',
        },
        splitLine: { show: false },
      },
      yAxis: {
        type: 'value',
        name: '秒',
        nameTextStyle: { color: '#64748b', fontSize: 11 },
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: {
          color: '#94a3b8',
          fontSize: 11,
          fontFamily: 'JetBrains Mono, monospace',
        },
        splitLine: { lineStyle: { color: 'rgba(148, 163, 184, 0.1)' } },
      },
      brush: {
        toolbox: ['lineX', 'clear'],
        brushLink: 'all',
        throttleType: 'debounce',
        throttleDelay: 300,
        seriesIndex: 'all',
        xAxisIndex: 0,
        brushStyle: {
          fill: 'rgba(56, 189, 248, 0.15)',
          stroke: '#38bdf8',
          lineWidth: 2,
        } as any,
        transformable: true,
        areas: createBrushAreas(),
      } as any,
      dataZoom: [
        {
          type: 'inside',
          xAxisIndex: 0,
          start: 0,
          end: 100,
          zoomOnMouseWheel: false,
          moveOnMouseMove: false,
        },
      ],
      series: createSeries(),
    }
  }

  function handleBrushSelected(chartInstance: echarts.ECharts, params: any) {
    const areas = params.batch[0]?.areas || []
    if (areas.length === 0) {
      filterStore.setTimeRange(null)
      return
    }

    const area = areas[0]
    if (area.coordRange && area.coordRange.length >= 2) {
      let [startIdx, endIdx] = area.coordRange
      startIdx = Math.max(0, Math.floor(startIdx))
      endIdx = Math.min(timestamps.value.length - 1, Math.ceil(endIdx))

      const startTime = timestamps.value[startIdx]
      const endTime = timestamps.value[endIdx]

      if (endTime - startTime > MAX_SELECTION_MS) {
        const midIdx = Math.floor((startIdx + endIdx) / 2)
        const maxSamples = Math.floor(MAX_SELECTION_MS / (15 * 60 * 1000))
        const halfSamples = Math.floor(maxSamples / 2)
        startIdx = Math.max(0, midIdx - halfSamples)
        endIdx = Math.min(timestamps.value.length - 1, midIdx + halfSamples)

        chartInstance?.setOption({
          brush: {
            areas: [{
              brushType: 'lineX',
              coordRange: [startIdx, endIdx],
              xAxisIndex: 0,
              style: {
                fill: 'rgba(56, 189, 248, 0.15)',
                stroke: '#38bdf8',
                lineWidth: 2,
              } as any,
            }],
          } as any,
        })
      }

      filterStore.setTimeRange([timestamps.value[startIdx], timestamps.value[endIdx]])
    }
  }

  function handleBrushEnd(chartInstance: echarts.ECharts) {
    const option = chartInstance.getOption()
    const brush = (option as any).brush?.[0]
    if (!brush?.areas || brush.areas.length === 0) {
      filterStore.setTimeRange(null)
    }
  }

  function clearSelection(chartInstance: echarts.ECharts | null) {
    filterStore.setTimeRange(null)
    if (chartInstance) {
      chartInstance.dispatchAction({
        type: 'brush',
        command: 'clear',
        areas: [],
      })
    }
  }

  const selectedRangeLabel = computed(() => {
    if (!filterStore.selectedTimeRange) return null
    const [start, end] = filterStore.selectedTimeRange
    const duration = Math.round((end - start) / 60000)
    return `${formatTime(start)} - ${formatTime(end)} (${duration}分钟)`
  })

  return {
    getChartOption,
    handleBrushSelected,
    handleBrushEnd,
    clearSelection,
    selectedRangeLabel,
    timestamps,
  }
}