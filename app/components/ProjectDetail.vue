<script setup lang="ts">
import type { Project } from '~/data/projects'

defineProps<{ project: Project }>()
defineEmits<{ close: [] }>()
</script>

<template>
  <div>
    <div class="flex items-center justify-between border-b border-line py-1.5 pl-4 pr-2">
      <span class="truncate font-mono text-xs text-sub">{{ project.repo }}</span>
      <button type="button" class="grid size-10 shrink-0 place-items-center rounded-lg hover:bg-hover" aria-label="상세 닫기" @click="$emit('close')"><AppIcon name="close" /></button>
    </div>
    <ProjectThumb :project="project" />
    <div class="space-y-5 p-4">
      <div>
        <VisibilityBadge :value="project.isPublic ? 'public' : 'private'" />
        <h2 class="mt-2 text-lg font-bold leading-snug">{{ project.title }}</h2>
        <p v-if="project.desc !== project.title" class="mt-1.5 text-sm leading-relaxed text-sub">{{ project.desc }}</p>
      </div>
      <dl class="space-y-3 border-t border-line pt-4 text-sm">
        <div v-if="project.period"><dt class="text-sub">{{ project.fromCommits ? '저장소 작업 기간' : '수행 기간' }}</dt><dd class="mt-0.5">{{ project.period }}</dd></div>
        <div v-if="project.publishing"><dt class="text-sub">퍼블리싱</dt><dd class="mt-0.5">{{ project.publishing }}</dd></div>
        <div v-if="project.type"><dt class="text-sub">분류</dt><dd class="mt-0.5">{{ project.type }}</dd></div>
        <div v-if="project.stack?.length"><dt class="text-sub">기술·솔루션</dt><dd class="mt-1.5 flex flex-wrap gap-1.5"><span v-for="t in project.stack" :key="t" class="rounded-md bg-hover px-2 py-1 text-xs">{{ t }}</span></dd></div>
      </dl>
      <div class="space-y-2">
        <a v-if="project.url" :href="project.url" target="_blank" rel="noopener" class="flex h-11 items-center justify-center gap-2 rounded-lg bg-accent font-semibold text-on-accent">작업물 보기 <AppIcon name="out" /></a>
        <p v-else class="flex min-h-11 items-center justify-center gap-2 rounded-lg bg-hover px-3 text-sm text-sub">
          <template v-if="!project.isPublic"><AppIcon name="lock" /> 비공개 작업물입니다</template>
          <template v-else>공개된 페이지가 없습니다</template>
        </p>
        <a v-if="project.site" :href="project.site" target="_blank" rel="noopener" class="flex h-11 items-center justify-center gap-2 rounded-lg border border-line text-sm hover:bg-hover">운영 사이트 <AppIcon name="out" /></a>
      </div>
    </div>
  </div>
</template>
