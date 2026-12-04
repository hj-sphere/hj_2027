<script setup lang="ts">
import { profile, visibleProjects as projects } from '~/data/projects'
import type { Filter } from '~/composables/usePortfolio'

const { query, filter, selectedRepo, selected, list } = usePortfolio()
// 빌드할 때 계산한 값을 브라우저에서도 그대로 쓴다
const years = useState('years', () => Math.floor((Date.now() - new Date(profile.since).getTime()) / (1000 * 60 * 60 * 24 * 365)))
const privateCount = projects.filter(p => p.visibility === 'private').length
const filters: { key: Filter, label: string, count: number }[] = [
  { key: 'all', label: '전체', count: projects.length },
  { key: 'public', label: '공개', count: projects.length - privateCount },
  { key: 'private', label: '비공개', count: privateCount },
]
const sheet = ref<HTMLElement | null>(null)
const isDesktop = ref(true)
let lastFocus: HTMLElement | null = null

function close() {
  selectedRepo.value = null
}
function pick(repo: string) {
  selectedRepo.value = repo
  document.getElementById(`p-${repo}`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
}
function toggleTheme() {
  const dark = document.documentElement.classList.toggle('dark')
  try { localStorage.setItem('theme', dark ? 'dark' : 'light') }
  catch { /* 저장할 수 없는 환경 */ }
}
function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') close()
  // 하단 시트가 열려 있으면 포커스를 시트 안에 둔다
  if (e.key === 'Tab' && sheet.value) {
    const items = [...sheet.value.querySelectorAll<HTMLElement>('a, button')]
    const first = items[0]
    const last = items.at(-1)
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus() }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus() }
  }
}

watch([selected, isDesktop], async ([now]) => {
  const open = !!now && !isDesktop.value
  document.body.style.overflow = open ? 'hidden' : ''
  if (open) {
    lastFocus ??= document.activeElement as HTMLElement
    await nextTick()
    sheet.value?.querySelector('button')?.focus()
  }
  else {
    lastFocus?.focus()
    lastFocus = null
  }
})

let mq: MediaQueryList | undefined
const onMq = () => { isDesktop.value = !!mq?.matches }
onMounted(() => {
  mq = matchMedia('(min-width: 1280px)')
  onMq()
  mq.addEventListener('change', onMq)
  addEventListener('keydown', onKey)
})
onUnmounted(() => {
  mq?.removeEventListener('change', onMq)
  removeEventListener('keydown', onKey)
})
</script>

<template>
  <div class="flex min-h-dvh flex-col lg:h-dvh lg:overflow-hidden">
    <a href="#works" class="sr-only focus:not-sr-only focus:fixed! focus:left-2 focus:top-2 focus:z-50 focus:bg-panel focus:p-3!">작업물 바로가기</a>

    <header class="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-3 border-b border-line bg-panel px-4">
      <a href="#top" class="flex items-center gap-2.5 font-semibold">
        <span class="grid size-8 place-items-center rounded-lg bg-accent text-sm font-bold text-on-accent">HJ</span>
        <span>김효주 <span class="text-sub">/</span> 포트폴리오</span>
      </a>
      <nav class="ml-auto flex items-center gap-1 text-sm" aria-label="바로가기">
        <a :href="`mailto:${profile.email}`" class="hidden h-9 items-center gap-2 rounded-lg px-3 hover:bg-hover sm:flex"><AppIcon name="mail" />메일</a>
        <a :href="profile.github" target="_blank" rel="noopener" class="hidden h-9 items-center gap-2 rounded-lg px-3 hover:bg-hover sm:flex"><AppIcon name="code" />GitHub</a>
        <button type="button" class="grid size-10 place-items-center rounded-lg hover:bg-hover" aria-label="밝은 화면, 어두운 화면 전환" @click="toggleTheme"><AppIcon name="moon" /></button>
      </nav>
    </header>

    <div class="flex min-h-0 flex-1">
      <!-- 왼쪽: 작업물 목록 -->
      <aside class="hidden w-64 shrink-0 flex-col border-r border-line bg-panel lg:flex" aria-label="작업물 목록">
        <p class="flex items-center justify-between px-4 pb-2 pt-4 text-sm font-semibold">작업물 <span class="font-normal text-sub">{{ list.length }}</span></p>
        <ul class="scroll-thin min-h-0 flex-1 overflow-y-auto px-2 pb-4 pt-1">
          <li v-for="p in list" :key="p.repo">
            <button type="button" class="flex h-9 w-full items-center gap-2 rounded-md px-2 text-left text-sm" :class="selectedRepo === p.repo ? 'bg-accent text-on-accent' : 'hover:bg-hover'" @click="pick(p.repo)">
              <AppIcon :name="p.visibility === 'private' ? 'lock' : 'frame'" class="size-3.5! opacity-70" />
              <span class="truncate">{{ p.title }}</span>
            </button>
          </li>
        </ul>
      </aside>

      <!-- 가운데: 캔버스 -->
      <main id="top" class="canvas-dots scroll-thin min-w-0 flex-1 lg:overflow-y-auto">
        <div class="px-4 py-6 sm:px-8 sm:py-8">
          <section>
            <p class="mb-1.5 flex items-center gap-1.5 font-mono text-xs text-accent"><AppIcon name="frame" class="size-3!" />README</p>
            <div class="relative bg-panel px-5 py-8 ring-2 ring-accent sm:px-10 sm:py-12">
              <SelectionHandles />
              <h1 class="text-[clamp(2rem,5vw,4rem)] font-extrabold leading-[1.15] tracking-tight">{{ profile.role }} <span class="text-accent">포트폴리오</span></h1>
              <p class="mt-5 max-w-xl leading-relaxed text-sub">웹 호환성과 접근성을 지키는 마크업을 만듭니다.<br>작업물을 최신순으로 모았습니다.</p>
              <dl class="mt-7 flex flex-wrap gap-x-10 gap-y-4">
                <div><dt class="text-sm text-sub">경력</dt><dd class="text-2xl font-bold"><a href="#history" class="group inline-flex items-center gap-1 underline-offset-4 hover:text-accent hover:underline">{{ years }}년 차<AppIcon name="down" class="size-5! text-accent transition-transform group-hover:translate-y-1" /><span class="sr-only">경력 보기</span></a></dd></div>
                <div><dt class="text-sm text-sub">작업물</dt><dd class="text-2xl font-bold">{{ projects.length }}개</dd></div>
                <div><dt class="text-sm text-sub">작업 시기</dt><dd class="text-2xl font-bold">{{ projects.at(-1)?.year }} - {{ projects[0]?.year }}</dd></div>
              </dl>
            </div>
          </section>

          <section id="works" class="scroll-mt-16 pt-10" aria-label="작업물">
            <div class="mb-6 flex flex-wrap items-center gap-3">
              <div class="flex rounded-lg border border-line bg-panel p-1" role="group" aria-label="공개 여부로 보기">
                <button v-for="f in filters" :key="f.key" type="button" class="h-8 rounded-md px-3 text-sm" :class="filter === f.key ? 'bg-hover font-semibold' : 'text-sub'" :aria-pressed="filter === f.key" @click="filter = f.key">{{ f.label }} {{ f.count }}</button>
              </div>
              <label class="flex h-10 min-w-0 flex-1 basis-52 items-center gap-2 rounded-lg border border-line bg-panel px-3 text-sub focus-within:border-accent sm:max-w-xs">
                <AppIcon name="search" /><span class="sr-only">작업물 검색</span>
                <input v-model="query" type="search" placeholder="이름, 기술, 연도 검색" class="w-full min-w-0 bg-transparent text-base text-ink outline-none placeholder:text-sub sm:text-sm">
              </label>
            </div>
            <div class="grid grid-cols-[repeat(auto-fill,minmax(min(100%,19rem),1fr))] gap-x-6 gap-y-8">
              <ProjectCard v-for="p in list" :key="p.repo" :project="p" />
            </div>
            <p v-if="!list.length" class="py-20 text-center text-sub">검색 결과가 없습니다. 다른 단어로 찾아보세요.</p>
          </section>

          <section id="history" class="scroll-mt-16 pt-14 lg:scroll-mt-6" aria-labelledby="history-title">
            <p class="mb-1.5 flex items-center gap-1.5 font-mono text-xs text-sub"><AppIcon name="frame" class="size-3!" />Career</p>
            <div class="border border-line bg-panel px-5 py-8 sm:px-10 sm:py-12">
              <HistoryTimeline />
            </div>
          </section>

          <section class="mt-12 border border-line bg-panel xl:hidden" aria-label="소개와 연락처"><ProfilePanel /></section>
        </div>
      </main>

      <!-- 오른쪽: 상세 (넓은 화면) -->
      <aside class="scroll-thin hidden w-80 shrink-0 overflow-y-auto border-l border-line bg-panel xl:block" aria-label="상세 정보">
        <ProjectDetail v-if="selected" :project="selected" @close="close" />
        <ProfilePanel v-else />
      </aside>
    </div>

    <!-- 하단 시트 (좁은 화면) -->
    <Transition name="sheet">
      <div v-if="selected && !isDesktop" class="fixed inset-0 z-40 flex items-end justify-center bg-black/50" @click.self="close">
        <div ref="sheet" class="sheet-body scroll-thin max-h-[88dvh] w-full max-w-xl overflow-y-auto rounded-t-2xl bg-panel pb-[env(safe-area-inset-bottom)]" role="dialog" aria-modal="true" :aria-label="selected.title">
          <ProjectDetail :project="selected" @close="close" />
        </div>
      </div>
    </Transition>
  </div>
</template>
