import { onBeforeUnmount, onMounted } from 'vue'

export function useResize(callback: () => void, delay = 200) {
  let timer: ReturnType<typeof setTimeout> | null = null

  const handler = () => {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => {
      callback()
    }, delay)
  }

  onMounted(() => {
    window.addEventListener('resize', handler)
  })

  onBeforeUnmount(() => {
    window.removeEventListener('resize', handler)
    if (timer) clearTimeout(timer)
  })

  return handler
}
