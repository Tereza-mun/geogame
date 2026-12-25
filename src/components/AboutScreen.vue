<script setup lang="ts">
import { onMounted, ref, useTemplateRef } from 'vue'

defineProps<{ intro?: boolean }>()
defineEmits<{ home: []; skip: [] }>()
const heading = useTemplateRef('heading')
const open = ref('Cíl')

const topics = [
  {
    id: 'goal',
    title: 'Cíl',
    text: 'Zeměkvíz je zeměpisný kvíz. Cílem je poznávat země světa: jejich vlajky, hlavní města, polohu na mapě, měny a sousední země. Kvízy nejsou na čas, před odpovědí si můžeš dát na rozmyšlenou.',
  },
  {
    id: 'solo',
    title: 'Sólo hra',
    text: 'Vyber téma a počet otázek. Správné odpovědi se ukládají do kolekce. Postup zůstává uložen v tomto telefonu.',
  },
  {
    id: 'collection',
    title: 'Kolekce',
    text: 'Každé téma má svou kolekci. Vlajku, město, stát, měnu nebo sousedy získáš, až je správně určíš. Kontinent je hotový, až poznáš jeho vlajky, státy, hlavní města, měny a sousedy.',
  },
  {
    id: 'levels',
    title: 'Úrovně',
    text: 'Až budeš mít všech šest kolekcí, můžeš získat odznak a postoupit na úroveň Expert, později pak na úroveň Šampion. Kolekce pak začnou znovu a každou odpověď bude potřeba trefit víckrát.',
  },
  {
    id: 'duel',
    title: 'Duel',
    text: 'Můžeš vyzvat kamaráda. Střídáte se a každý dostane 10 otázek. Odpovědi z duelu se do kolekce nezapisují. Vyhrané duely uvidíš u trofeje vedle svého jména.',
  },
]

function toggle(title: string) {
  open.value = open.value === title ? '' : title
}

onMounted(() => {
  window.scrollTo(0, 0)
  heading.value?.focus({ preventScroll: true })
})
</script>

<template>
  <main class="screen gap-4 pb-8">
    <header class="sticky top-0 z-10 flex items-center gap-3 bg-deep/95 py-1">
      <button
        v-if="!intro"
        type="button"
        class="-ml-2 grid size-11 shrink-0 place-items-center rounded-full hover:bg-deep-2"
        aria-label="Zpět"
        @click="$emit('home')"
      >
        <svg viewBox="0 0 24 24" class="size-6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M15 5 8 12l7 7" /></svg>
      </button>
      <h1 ref="heading" tabindex="-1" class="min-w-0 flex-1 text-2xl font-extrabold" :class="intro ? 'ml-4' : ''">Jak hrát</h1>
      <button
        v-if="intro"
        type="button"
        class="h-10 shrink-0 rounded-full px-3 text-base font-extrabold text-sun"
        @click="$emit('skip')"
      >
        Přeskočit
      </button>
    </header>

    <section v-for="topic in topics" :key="topic.title" class="rounded-3xl bg-abyss">
      <h2>
        <button
          type="button"
          class="flex w-full items-center gap-5 px-4 py-4 text-left"
          :aria-expanded="open === topic.title"
          @click="toggle(topic.title)"
        >
          <span class="grid size-6 shrink-0 place-items-center text-sun" aria-hidden="true">
            <svg v-if="topic.id === 'goal'" viewBox="0 0 24 24" class="size-6" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="8" />
              <circle cx="12" cy="12" r="3.2" />
              <path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4" />
            </svg>
            <svg v-else-if="topic.id === 'solo'" viewBox="0 0 24 24" class="size-6" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="8" r="3.25" />
              <path d="M5.5 19.25c.7-3.2 3.2-5 6.5-5s5.8 1.8 6.5 5" />
            </svg>
            <svg v-else-if="topic.id === 'collection'" viewBox="0 0 24 24" class="size-6" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round">
              <rect x="4" y="7" width="16" height="13" rx="2" />
              <path d="M8 7V5.8A1.8 1.8 0 0 1 9.8 4h4.4A1.8 1.8 0 0 1 16 5.8V7" />
              <path d="m8.5 13.2 2.2 2.2 4.8-4.8" />
            </svg>
            <svg v-else-if="topic.id === 'levels'" viewBox="0 0 24 24" class="size-6">
              <path fill="currentColor" d="m12 2.4 2.35 6.2 6.65.28-5.2 4.1 1.78 6.42L12 16.2l-5.58 3.2 1.78-6.42-5.2-4.1 6.65-.28z" />
            </svg>
            <span v-else class="flex items-center">
              <svg viewBox="0 0 24 24" class="size-5" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="8" r="3.25" />
                <path d="M5.5 19.25c.7-3.2 3.2-5 6.5-5s5.8 1.8 6.5 5" />
              </svg>
              <svg viewBox="0 0 24 24" class="-ml-1.5 size-5" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="8" r="3.25" />
                <path d="M5.5 19.25c.7-3.2 3.2-5 6.5-5s5.8 1.8 6.5 5" />
              </svg>
            </span>
          </span>
          <span class="min-w-0 flex-1 text-lg font-extrabold">{{ topic.title }}</span>
          <svg
            viewBox="0 0 24 24"
            class="size-5 shrink-0 text-sea transition"
            :class="open === topic.title ? 'rotate-180' : ''"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
      </h2>
      <p v-if="open === topic.title" class="px-4 pb-4 pl-[3.75rem] text-sea">{{ topic.text }}</p>
    </section>

  </main>
</template>
