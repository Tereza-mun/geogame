<script setup lang="ts">
import { onMounted, ref, useTemplateRef } from 'vue'
import BackButton from '../ui/BackButton.vue'
import ChevronDownIcon from '../ui/icons/ChevronDownIcon.vue'
import CollectionIcon from '../ui/icons/CollectionIcon.vue'
import PeopleIcon from '../ui/icons/PeopleIcon.vue'
import PersonIcon from '../ui/icons/PersonIcon.vue'
import StarIcon from '../ui/icons/StarIcon.vue'
import TargetIcon from '../ui/icons/TargetIcon.vue'

defineProps<{ intro?: boolean }>()
defineEmits<{ home: []; skip: [] }>()
const heading = useTemplateRef('heading')
const open = ref('Cíl')

const topics = [
  {
    id: 'goal',
    title: 'Cíl',
    text: 'Zeměkvíz je zeměpisný kvíz. Cílem je poznávat země světa: jejich vlajky, hlavní města, polohu na mapě, měny, jazyky a sousední země. Kvízy nejsou na čas, před odpovědí si můžeš dát na rozmyšlenou.',
  },
  {
    id: 'solo',
    title: 'Sólo hra',
    text: 'Vyber téma a počet otázek. Správné odpovědi se ukládají do kolekce. Postup zůstává uložen v tomto telefonu.',
  },
  {
    id: 'collection',
    title: 'Kolekce',
    text: 'Každé téma má svou kolekci. Vlajku, město, stát, měnu, jazyk nebo sousedy získáš, až je správně určíš. Kontinent je hotový, až poznáš jeho vlajky, státy, hlavní města, měny, jazyky a sousedy.',
  },
  {
    id: 'levels',
    title: 'Úrovně',
    text: 'Až budeš mít všech sedm kolekcí, můžeš získat odznak a postoupit na úroveň Expert, později pak na úroveň Šampion. Kolekce pak začnou znovu a každou odpověď bude potřeba trefit víckrát.',
  },
  {
    id: 'multiplayer',
    title: 'Multiplayer',
    text: 'Můžeš hrát ve dvou, ve třech nebo ve čtyřech. Střídáte se. Ve dvou dostane každý 10 otázek, ve třech 7 a ve čtyřech 5. Odpovědi se do kolekce nezapisují. Vyhrané hry uvidíš u trofeje vedle svého jména.',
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
      <BackButton v-if="!intro" @click="$emit('home')" />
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
            <TargetIcon v-if="topic.id === 'goal'" icon-class="size-6" />
            <PersonIcon v-else-if="topic.id === 'solo'" icon-class="size-6" />
            <CollectionIcon v-else-if="topic.id === 'collection'" icon-class="size-6" />
            <StarIcon v-else-if="topic.id === 'levels'" icon-class="size-6" />
            <PeopleIcon v-else icon-class="size-5" />
          </span>
          <span class="min-w-0 flex-1 text-lg font-extrabold">{{ topic.title }}</span>
          <ChevronDownIcon class="size-5 shrink-0 text-sea transition" :class="open === topic.title ? 'rotate-180' : ''" />
        </button>
      </h2>
      <p v-if="open === topic.title" class="px-4 pb-4 pl-[3.75rem] text-sea">{{ topic.text }}</p>
    </section>

  </main>
</template>
