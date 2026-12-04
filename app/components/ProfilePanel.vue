<script setup lang="ts">
import { profile } from '~/data/projects'
// 일하는 방식, 사용 기술은 README(app.vue)로 옮겼다
</script>

<template>
  <section class="p-4 text-sm">
    <h2 class="font-semibold">연락처</h2>
    <a :href="`mailto:${profile.email}`" class="mt-2 flex min-h-10 items-center gap-2 hover:text-accent"><AppIcon name="mail" />{{ profile.email }}</a>
    <a :href="profile.github" target="_blank" rel="noopener" class="flex min-h-10 items-center gap-2 hover:text-accent"><AppIcon name="code" />github.com/hj-sphere</a>
  </section>
</template>
