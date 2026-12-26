<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{ count?: number; loop?: boolean }>(), { count: 36, loop: false })

const pieces = computed(() =>
  Array.from({ length: props.count }, (_, i) => ({
    left: `${(i * 17) % 100}%`,
    delay: `${(i % (props.loop ? 14 : 9)) * (props.loop ? 0.22 : 0.12)}s`,
    duration: props.loop ? `${6.2 + (i % 6) * 0.45}s` : `${2.4 + (i % 5) * 0.25}s`,
    color: ['#ffc84a', '#e4572e', '#fffdf7', '#3dbe74', '#cfe6ea'][i % 5],
    rotate: `${(i * 37) % 360}deg`,
  })),
)
</script>

<template>
  <div class="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
    <span
      v-for="(piece, i) in pieces"
      :key="i"
      class="confetti absolute top-[-1.5rem] h-3 w-2 rounded-sm"
      :class="loop ? 'confetti-loop' : 'confetti-once'"
      :style="{ left: piece.left, background: piece.color, animationDelay: piece.delay, animationDuration: piece.duration, '--spin': piece.rotate }"
    />
  </div>
</template>

<style scoped>
.confetti {
  animation-name: fall;
  animation-timing-function: linear;
}
.confetti-once {
  animation-fill-mode: forwards;
}
.confetti-loop {
  animation-iteration-count: infinite;
}
@keyframes fall {
  to {
    transform: translateY(110vh) rotate(var(--spin));
    opacity: 0.2;
  }
}
@media (prefers-reduced-motion: reduce) {
  .confetti {
    display: none;
  }
}
</style>
