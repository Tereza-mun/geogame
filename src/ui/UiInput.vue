<script setup lang="ts">
const model = defineModel<string>({ default: '' })
</script>

<template>
  <input v-model="model" type="text" class="rounded-2xl bg-paper px-4 font-bold text-deep outline-none" />
</template>
