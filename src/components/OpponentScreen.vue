<script setup lang="ts">
import { computed, onMounted, ref, useTemplateRef, watch } from 'vue'
import AvatarIcon from '../ui/AvatarIcon.vue'
import AvatarPicker from '../ui/AvatarPicker.vue'
import HomeButton from '../ui/HomeButton.vue'
import ScreenHeader from '../ui/ScreenHeader.vue'
import UiButton from '../ui/UiButton.vue'
import UiInput from '../ui/UiInput.vue'
import { MAX_NAME, cleanName, type AvatarId, type Profile } from '../lib/profile'

const props = defineProps<{ saved: Profile[]; opponents: number }>()
const emit = defineEmits<{ home: []; start: []; done: [profiles: Profile[]]; reset: [] }>()
const header = useTemplateRef('header')

const TITLES = ['Druhý hráč', 'Třetí hráč', 'Čtvrtý hráč']
const chosen = ref<Profile[]>(props.saved.slice(0, props.opponents))
const step = ref(0)
const editing = ref(!chosen.value[0])
const name = ref('')
const avatar = ref<AvatarId | null>(null)
const ready = computed(() => cleanName(name.value).length > 0 && avatar.value !== null)
const reviewing = computed(() => !editing.value && Boolean(chosen.value[step.value]))
const title = computed(() => TITLES[step.value] ?? 'Další hráč')

function fill(profile: Profile | undefined) {
  name.value = profile?.name ?? ''
  avatar.value = profile?.avatar ?? null
}

function showStep(index: number) {
  step.value = index
  editing.value = !chosen.value[index]
  fill(chosen.value[index])
}

function advance() {
  if (step.value + 1 < props.opponents) {
    showStep(step.value + 1)
    return
  }
  emit('done', chosen.value.slice(0, props.opponents))
}

function beginEdit() {
  editing.value = true
  fill(chosen.value[step.value])
}

function submit() {
  const cleaned = cleanName(name.value)
  if (!cleaned || !avatar.value) return
  const next = [...chosen.value]
  next[step.value] = { name: cleaned, avatar: avatar.value }
  chosen.value = next
  advance()
}

function confirmSaved() {
  if (!chosen.value[step.value]) return
  advance()
}

function reset() {
  chosen.value = []
  showStep(0)
  emit('reset')
}

watch(
  () => [props.saved, props.opponents] as const,
  () => {
    chosen.value = props.saved.slice(0, props.opponents)
    showStep(0)
  },
  { immediate: true },
)

onMounted(() => header.value?.focus({ preventScroll: true }))
</script>

<template>
  <main class="screen relative h-dvh max-h-dvh gap-5 overflow-hidden pb-14 land:gap-2 land:pt-[calc(0.5rem+16px)]">
    <ScreenHeader ref="header" class="shrink-0" :title="title" title-class="text-2xl font-extrabold land:text-xl" @back="$emit('home')">
      <p class="text-sea">Zadej jméno a vyber avatar</p>
    </ScreenHeader>

    <section v-if="reviewing && chosen[step]" class="flex flex-1 flex-col gap-4 land:gap-2">
      <div class="flex items-center gap-3 rounded-2xl bg-deep-2 px-4 py-4 land:py-2">
        <AvatarIcon :avatar="chosen[step]!.avatar" icon-class="size-14 shrink-0 land:size-10" />
        <div class="min-w-0">
          <p class="text-sm text-sea">{{ title }}</p>
          <p class="truncate text-2xl font-extrabold land:text-xl">{{ chosen[step]!.name }}</p>
        </div>
      </div>
      <UiButton class="h-14 text-lg land:h-11" @click="confirmSaved">
        Pokračovat
      </UiButton>
      <UiButton variant="secondary" class="h-14 text-lg land:h-11" @click="beginEdit">
        Změnit jméno a avatar
      </UiButton>
      <UiButton variant="plain" class="h-14 text-lg land:h-11" @click="reset">
        Smazat uložené hráče
      </UiButton>
    </section>

    <form v-else class="flex min-h-0 flex-1 flex-col gap-5 land:gap-2" @submit.prevent="submit">
      <label class="flex shrink-0 flex-col gap-2 land:gap-1">
        <span class="font-extrabold">Jak se hráč jmenuje?</span>
        <UiInput
          v-model="name"
          name="opponent"
          autocomplete="nickname"
          :maxlength="MAX_NAME"
          class="h-14 text-lg land:h-11"
          placeholder="Přezdívka"
        />
      </label>

      <fieldset class="flex min-h-0 flex-1 flex-col">
        <legend class="mb-2 shrink-0 font-extrabold land:mb-1">Vyber avatar</legend>
        <div class="min-h-0 flex-1 overflow-y-auto overscroll-contain px-1 pt-1 pb-[calc(9rem+max(1rem,env(safe-area-inset-bottom)))] land:pb-[calc(4.5rem+max(0.5rem,env(safe-area-inset-bottom)))]">
          <AvatarPicker v-model="avatar" label="Avatar hráče" icon-class="size-14 land:size-10" button-class="p-1.5 land:p-1" />
        </div>
      </fieldset>

      <div class="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-linear-to-t from-deep from-55% via-deep/90 to-transparent px-4 pt-10 pb-[calc(3.75rem+max(1rem,env(safe-area-inset-bottom)))] land:pt-4 land:pb-[max(1rem,env(safe-area-inset-bottom))]">
        <UiButton
          type="submit"
          class="pointer-events-auto h-14 w-full text-lg land:h-11 land:w-[calc(100%-4.25rem)]"
          :disabled="!ready"
          fade-disabled
        >
          Pokračovat
        </UiButton>
      </div>
    </form>
    <HomeButton @click="$emit('start')" />
  </main>
</template>
