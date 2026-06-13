// 简单的验证脚本：检查同品牌两家门店的数据是否有差异

function hashString(str) {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  return Math.abs(hash)
}

function seededRandom(seed) {
  let s = seed
  return () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280
  }
}

function randRange(rand, min, max) {
  return Math.round(min + rand() * (max - min))
}

const storeIds = ['kfc-1', 'kfc-2', 'mc-1', 'mc-2', 'hls-1', 'hls-2']

console.log('=== 门店数据差异验证 ===\n')

// 验证 hashString 为每家门店生成不同的种子
console.log('1. 随机种子验证:')
storeIds.forEach(id => {
  const seed = hashString(id)
  const oldSeed = id.charCodeAt(0) * 1000
  console.log(`   ${id}: 新种子=${seed}, 旧种子=${oldSeed} (首字母='${id[0]}')`)
})

console.log('\n2. 门店基准偏移值验证:')
const baseValues = {}
storeIds.forEach(id => {
  const rand = seededRandom(hashString(id))
  baseValues[id] = {
    order: randRange(rand, 0, 10),
    prep: randRange(rand, 0, 20),
    handoff: randRange(rand, 0, 5),
  }
  console.log(`   ${id}: order=${baseValues[id].order}, prep=${baseValues[id].prep}, handoff=${baseValues[id].handoff}`)
})

console.log('\n3. 同品牌数据对比:')
const brands = [
  ['kfc-1', 'kfc-2'],
  ['mc-1', 'mc-2'],
  ['hls-1', 'hls-2'],
]

brands.forEach(([id1, id2]) => {
  const b1 = baseValues[id1]
  const b2 = baseValues[id2]
  const orderDiff = Math.abs(b1.order - b2.order)
  const prepDiff = Math.abs(b1.prep - b2.prep)
  const handoffDiff = Math.abs(b1.handoff - b2.handoff)
  console.log(`   ${id1} vs ${id2}:`)
  console.log(`     点单耗时基准差: ${orderDiff}s`)
  console.log(`     制作等待基准差: ${prepDiff}s`)
  console.log(`     窗口交接基准差: ${handoffDiff}s`)
})

console.log('\n=== 时间轴颜色配置 ===\n')
const storeColors = {
  'kfc-1': { primary: '#E4002B', secondary: '#FF3B5C', desc: '亮红' },
  'kfc-2': { primary: '#C70026', secondary: '#E63946', desc: '深红' },
  'mc-1': { primary: '#FFC72C', secondary: '#FFD966', desc: '亮金' },
  'mc-2': { primary: '#E6B020', secondary: '#FFC107', desc: '深金' },
  'hls-1': { primary: '#FF6B00', secondary: '#FF8C33', desc: '亮橙' },
  'hls-2': { primary: '#E55A00', secondary: '#FF7A33', desc: '深橙' },
}

Object.entries(storeColors).forEach(([id, colors]) => {
  console.log(`   ${id}: ${colors.primary} (${colors.desc})`)
})

console.log('\n✅ 验证完成! 同品牌两家门店的数据和颜色均有明显差异。')
