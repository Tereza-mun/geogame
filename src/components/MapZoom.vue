<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps<{ src: string; alt: string }>()

// Maps are drawn MAP_OUT times wider than the starting view. Scale 1 shows that whole map.
const MIN = 1
const START = 3
const MAX = 15
const STEP = 1.6

const limit = ref<HTMLElement | null>(null)
const frame = ref<HTMLElement | null>(null)
const scale = ref(START)
const x = ref(0)
const y = ref(0)
const frameSize = ref({ width: '100%', height: 'auto' })
let observer: ResizeObserver | null = null

function fit() {
  const el = limit.value
  if (!el) return
  const maxW = el.clientWidth
  const maxH = el.clientHeight
  if (!maxW || !maxH) return
  let width = maxW
  let height = (width * 3) / 4
  // On a portrait phone the map stays as wide as the answers. A short slot shortens it instead.
  // Landscape keeps the answer width too, so a short screen does not shrink the map into a stamp.
  const portraitPhone = window.matchMedia('(max-width: 639px) and (orientation: portrait)').matches
  const landscapePhone = window.matchMedia('(orientation: landscape) and (max-height: 520px)').matches
  if (height > maxH) {
    height = maxH
    if (!portraitPhone && !landscapePhone) width = (height * 4) / 3
  }
  frameSize.value = { width: `${width}px`, height: `${height}px` }
}

onMounted(() => {
  fit()
  observer = new ResizeObserver(fit)
  if (limit.value) observer.observe(limit.value)
})
onBeforeUnmount(() => observer?.disconnect())

const pointers = new Map<number, { x: number; y: number }>()
let pinch: { distance: number; scale: number; x: number; y: number } | null = null
let drag: { id: number; x: number; y: number; originX: number; originY: number } | null = null

const imageStyle = computed(() => ({
  transform: `translate(${x.value}px, ${y.value}px) scale(${scale.value})`,
}))

function clamp() {
  const el = frame.value
  if (!el) return
  scale.value = Math.min(MAX, Math.max(MIN, scale.value))
  if (scale.value <= MIN) {
    x.value = 0
    y.value = 0
    return
  }
  const maxX = (el.clientWidth * (scale.value - 1)) / 2
  const maxY = (el.clientHeight * (scale.value - 1)) / 2
  x.value = Math.min(maxX, Math.max(-maxX, x.value))
  y.value = Math.min(maxY, Math.max(-maxY, y.value))
}

function zoomTo(next: number, clientX?: number, clientY?: number) {
  const el = frame.value
  const clamped = Math.min(MAX, Math.max(MIN, next))
  if (el && clientX != null && clientY != null && scale.value > 0) {
    const rect = el.getBoundingClientRect()
    const px = clientX - rect.left - rect.width / 2
    const py = clientY - rect.top - rect.height / 2
    const ratio = clamped / scale.value
    x.value = px - (px - x.value) * ratio
    y.value = py - (py - y.value) * ratio
  }
  scale.value = clamped
  clamp()
}

function zoomBy(factor: number) {
  zoomTo(scale.value * factor)
}

function reset() {
  scale.value = START
  x.value = 0
  y.value = 0
  pointers.clear()
  pinch = null
  drag = null
}

watch(() => props.src, reset)

function pointerList() {
  return [...pointers.values()]
}

function pinchDistance() {
  const [a, b] = pointerList()
  if (!a || !b) return 0
  return Math.hypot(a.x - b.x, a.y - b.y)
}

function pinchMidpoint() {
  const [a, b] = pointerList()
  if (!a || !b) return null
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
}

function onPointerDown(event: PointerEvent) {
  const el = frame.value
  if (!el) return
  try {
    el.setPointerCapture(event.pointerId)
  } catch {
    // Synthetic events and some browsers can refuse capture; dragging still works without it.
  }
  pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
  if (pointers.size === 2) {
    pinch = { distance: pinchDistance(), scale: scale.value, x: x.value, y: y.value }
    drag = null
  } else if (pointers.size === 1 && scale.value > MIN) {
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, originX: x.value, originY: y.value }
  }
}

function onPointerMove(event: PointerEvent) {
  if (!pointers.has(event.pointerId)) return
  pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
  if (pointers.size >= 2 && pinch && pinch.distance > 0) {
    const mid = pinchMidpoint()
    if (!mid) return
    scale.value = pinch.scale
    x.value = pinch.x
    y.value = pinch.y
    zoomTo(pinch.scale * (pinchDistance() / pinch.distance), mid.x, mid.y)
    return
  }
  if (drag && drag.id === event.pointerId) {
    x.value = drag.originX + (event.clientX - drag.x)
    y.value = drag.originY + (event.clientY - drag.y)
    clamp()
  }
}

function onPointerUp(event: PointerEvent) {
  pointers.delete(event.pointerId)
  if (pointers.size < 2) pinch = null
  if (pointers.size === 1 && scale.value > MIN) {
    const [id, point] = [...pointers.entries()][0]!
    drag = { id, x: point.x, y: point.y, originX: x.value, originY: y.value }
  } else if (pointers.size === 0) {
    drag = null
  }
}

function onWheel(event: WheelEvent) {
  zoomTo(scale.value * (event.deltaY < 0 ? 1.12 : 1 / 1.12), event.clientX, event.clientY)
}
</script>

<template>
  <div ref="limit" class="flex h-full max-h-full w-full max-w-full items-center justify-center">
    <div
      ref="frame"
      class="relative touch-none overflow-hidden rounded-xl bg-sea"
      :style="frameSize"
      :class="scale > MIN ? 'cursor-grab active:cursor-grabbing' : ''"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerUp"
      @wheel.prevent="onWheel"
    >
        <img
          :src="src"
          :alt="alt"
          width="640"
          height="480"
          fetchpriority="high"
          draggable="false"
          class="h-full w-full origin-center object-cover select-none"
          :style="imageStyle"
        />
        <p class="sr-only mouse:hidden">Mapu přiblížíš a oddálíš dvěma prsty.</p>
        <span
          class="pointer-events-none absolute right-2 bottom-2 grid size-8 place-items-center rounded-full bg-deep/80 text-paper shadow mouse:hidden"
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" class="size-4" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="10.5" cy="10.5" r="6" />
            <path d="m15 15 5 5" />
          </svg>
        </span>
        <div class="absolute right-2 bottom-2 hidden flex-col gap-1 mouse:flex">
          <button
            type="button"
            class="grid size-9 place-items-center rounded-full bg-deep/85 text-xl font-bold text-paper shadow disabled:opacity-40"
            aria-label="Přiblížit"
            :disabled="scale >= MAX"
            @pointerdown.stop
            @click="zoomBy(STEP)"
          >+</button>
          <button
            type="button"
            class="grid size-9 place-items-center rounded-full bg-deep/85 text-xl font-bold text-paper shadow disabled:opacity-40"
            aria-label="Oddálit"
            :disabled="scale <= MIN"
            @pointerdown.stop
            @click="zoomBy(1 / STEP)"
          >−</button>
        </div>
    </div>
  </div>
</template>
