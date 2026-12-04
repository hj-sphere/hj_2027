<script setup lang="ts">
defineProps<{ value: 'public' | 'private' }>()
</script>

<template>
  <span class="inline-flex shrink-0 items-center gap-1 rounded-full border border-line px-2 py-0.5 text-xs text-sub">
    <AppIcon v-if="value === 'private'" name="lock" class="size-3!" />{{ value === 'private' ? '비공개' : '공개' }}
  </span>
</template>
