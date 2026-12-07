<script setup lang="ts">
import type { Project } from '~/data/projects'

const props = defineProps<{ project: Project }>()
const { selectedRepo } = usePortfolio()
const active = computed(() => selectedRepo.value === props.project.repo)
</script>

<template>
  <article :id="`p-${project.repo}`" class="group scroll-my-6">
    <p class="mb-1.5 flex items-center gap-1.5 font-mono text-xs" :class="active ? 'text-accent' : 'text-sub group-hover:text-accent'">
      <AppIcon name="frame" class="size-3!" /><span class="truncate">{{ project.repo }}</span>
    </p>
    <div class="relative bg-panel" :class="active ? 'ring-2 ring-accent' : 'ring-1 ring-line group-hover:ring-2 group-hover:ring-accent'">
      <SelectionHandles v-if="active" />
      <ProjectThumb :project="project" />
      <div class="flex items-start gap-3 border-t border-line p-4">
        <div class="min-w-0 flex-1">
          <h3 class="font-semibold leading-snug">
            <button type="button" class="text-left after:absolute after:inset-0" :aria-pressed="active" @click="selectedRepo = project.repo">{{ project.title }}</button>
          </h3>
          <p class="mt-1.5 text-sm text-sub">{{ [project.year, project.type, ...(project.stack ?? [])].filter(Boolean).join(' · ') }}</p>
        </div>
        <a v-if="project.url" :href="project.url" target="_blank" rel="noopener" class="relative z-10 grid size-9 shrink-0 place-items-center rounded-lg text-sub hover:bg-hover hover:text-accent" :aria-label="`${project.title} 새 창으로 열기`"><AppIcon name="out" /></a>
        <VisibilityBadge v-else-if="!project.isPublic" value="private" />
      </div>
    </div>
  </article>
</template>
