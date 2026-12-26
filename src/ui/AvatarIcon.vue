<script setup lang="ts">
import type { AvatarId } from '../lib/profile'

defineProps<{ avatar: AvatarId; iconClass?: string }>()
</script>

<template>
  <img :src="`/avatars/${avatar}.png`" alt="" width="68" height="68" :class="iconClass" />
</template>
