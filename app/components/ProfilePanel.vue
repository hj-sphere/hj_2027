<script setup lang="ts">
import { profile } from '~/data/projects'
</script>

<template>
  <div class="divide-y divide-line">
    <section class="p-4">
      <h2 class="text-sm font-semibold">일하는 방식</h2>
      <dl class="mt-3 space-y-3 text-sm">
        <div v-for="s in profile.strengths" :key="s.name"><dt class="font-medium text-accent">{{ s.name }}</dt><dd class="mt-0.5 leading-relaxed text-sub">{{ s.text }}</dd></div>
      </dl>
    </section>
    <section class="p-4">
      <h2 class="text-sm font-semibold">사용 기술</h2>
      <ul class="mt-3 flex flex-wrap gap-1.5"><li v-for="s in profile.skills" :key="s" class="rounded-md bg-hover px-2 py-1 text-xs">{{ s }}</li></ul>
    </section>
    <section class="p-4 text-sm">
      <h2 class="font-semibold">연락처</h2>
      <a :href="`mailto:${profile.email}`" class="mt-2 flex min-h-10 items-center gap-2 hover:text-accent"><AppIcon name="mail" />{{ profile.email }}</a>
      <a :href="profile.github" target="_blank" rel="noopener" class="flex min-h-10 items-center gap-2 hover:text-accent"><AppIcon name="code" />github.com/hj-sphere</a>
    </section>
  </div>
</template>
