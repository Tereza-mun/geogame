<script setup lang="ts">
import { computed, onMounted, useTemplateRef } from 'vue'
import { isCollected, knownSkills, skillsFor } from '../game/collection'
import { useGameStore } from '../stores/game'

defineEmits<{ home: [] }>()
const game = useGameStore()
const heading = useTemplateRef('heading')

const countries = computed(() => [...game.countries].sort((a, b) => a.name.localeCompare(b.name, 'cs')))

onMounted(() => {
  window.scrollTo(0, 0)
  heading.value?.focus({ preventScroll: true })
})
</script>

<template>
  <main class="screen gap-4">
    <header class="flex items-center gap-3">
      <button type="button" class="-ml-2 grid size-11 shrink-0 place-items-center rounded-full hover:bg-deep-2" aria-label="Zpět" @click="$emit('home')">
        <svg viewBox="0 0 24 24" class="size-6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M15 5 8 12l7 7" /></svg>
      </button>
      <div>
        <h1 ref="heading" tabindex="-1" class="text-2xl font-extrabold">Sbírka zemí</h1>
        <p class="text-sea">{{ game.collected }} ze {{ game.countries.length }}</p>
      </div>
    </header>

    <p class="text-sea">Zemi máš ve sbírce, až ji dvakrát správně poznáš podle vlajky, hlavního města i mapy.</p>

    <ul class="grid grid-cols-3 gap-2 sm:grid-cols-4">
      <li
        v-for="c in countries"
        :key="c.code"
        class="rounded-xl bg-abyss p-2 text-center"
        :class="isCollected(game.collection, c) ? '' : 'opacity-70'"
      >
        <img :src="`/flags/${c.flag}`" alt="" width="64" height="48" loading="lazy" class="mx-auto h-12 w-16 rounded object-cover" :class="isCollected(game.collection, c) ? '' : 'grayscale'" />
        <p class="mt-1 truncate text-sm font-bold" :title="c.name">{{ c.name }}</p>
        <p class="text-xs text-sea">{{ knownSkills(game.collection, c) }}/{{ skillsFor(c).length }}</p>
      </li>
    </ul>
  </main>
</template>
