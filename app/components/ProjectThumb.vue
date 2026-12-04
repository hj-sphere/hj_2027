<script setup lang="ts">
import type { Project } from '~/data/projects'

defineProps<{ project: Project }>()
const { thumb } = usePortfolio()
</script>

<template>
  <div class="aspect-[16/10] overflow-hidden bg-hover">
    <img v-if="project.thumb" :src="thumb(project.thumb)" :alt="`${project.title} 화면`" width="1120" height="700" loading="lazy" class="size-full object-cover object-top">
    <div v-else class="flex size-full flex-col items-center justify-center gap-3 p-4 text-sub">
      <AppIcon name="lock" class="size-6!" />
      <span class="text-sm">화면 비공개</span>
    </div>
  </div>
</template>
