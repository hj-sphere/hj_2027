<script setup lang="ts">
import { profile, visibleProjects as projects } from '~/data/projects'
import type { Filter } from '~/composables/usePortfolio'

const { query, filter, selectedRepo, selected, list } = usePortfolio()
// 빌드할 때 계산한 값을 브라우저에서도 그대로 쓴다
const years = useState('years', () => Math.floor((Date.now() - new Date(profile.since).getTime()) / (1000 * 60 * 60 * 24 * 365)))
const privateCount = projects.filter(p => !p.isPublic).length
const filters: { key: Filter, label: string, count: number }[] = [
  { key: 'all', label: '전체', count: projects.length },
  { key: 'public', label: '공개', count: projects.length - privateCount },
  { key: 'private', label: '비공개', count: privateCount },
]
// 화면에서 숨긴 영역. true로 바꾸면 다시 보인다
const show = {
  cards: false, // 가운데 작업물 카드 목록 (필터, 검색 포함)
  // 경력 모양: 'gantt' 가로 막대형, 'calendar' 세로 달력형, 'timeline' 처음 만든 타임라인형
  history: 'gantt' as 'gantt' | 'calendar' | 'timeline',
}
const sheet = ref<HTMLElement | null>(null)
const isDesktop = ref(true)
let lastFocus: HTMLElement | null = null

function close() {
  selectedRepo.value = null
}
function pick(repo: string) {
  selectedRepo.value = repo
  // 카드 목록을 다시 보여 줘도 경력 쪽으로 간다. 경력에 없는 작업만 카드로 간다
  const target = document.getElementById(`h-${repo}`) ?? document.getElementById(`p-${repo}`)
  target?.scrollIntoView({ behavior: 'smooth', block: 'center' })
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
    <a href="#history" class="sr-only focus:not-sr-only focus:fixed! focus:left-2 focus:top-2 focus:z-50 focus:bg-panel focus:p-3!">경력 바로가기</a>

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
              <AppIcon :name="!p.isPublic ? 'lock' : 'frame'" class="size-3.5! opacity-70" />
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
              <h1 class="text-[clamp(1.75rem,3.5vw,2.75rem)] font-extrabold leading-[1.2] tracking-tight">{{ profile.role }} <span class="text-accent">포트폴리오</span></h1>
              <p class="mt-4 max-w-xl leading-relaxed text-sub"><strong class="hl">구축</strong>부터 <strong class="hl">운영</strong>, <strong class="hl">웹 접근성</strong> 인증까지 다양한 프로젝트 경험을 바탕으로<br>고객의 니즈에 맞춘 <strong class="hl">UI</strong>를 구현하고 최적의 <strong class="hl">UX</strong>를 제공합니다.</p>

              <!-- 일하는 방식, 사용 기술 -->
              <div class="mt-8 grid gap-8 border-t border-line pt-8 md:grid-cols-2 md:gap-10">
                <section aria-labelledby="way-title">
                  <h2 id="way-title" class="text-sm font-semibold">일하는 방식</h2>
                  <dl class="mt-3 space-y-3 text-sm">
                    <div v-for="s in profile.strengths" :key="s.name"><dt class="font-medium text-accent">{{ s.name }}</dt><dd class="mt-0.5 leading-relaxed text-sub">{{ s.text }}</dd></div>
                  </dl>
                </section>
                <section aria-labelledby="skill-title">
                  <h2 id="skill-title" class="text-sm font-semibold">사용 기술</h2>
                  <ul class="mt-3 flex flex-wrap gap-1.5"><li v-for="s in profile.skills" :key="s" class="rounded-md bg-hover px-2 py-1 text-xs">{{ s }}</li></ul>
                </section>
              </div>
            </div>
          </section>

          <section v-if="show.cards" id="works" class="scroll-mt-16 pt-10" aria-label="작업물">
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
              <HistoryGantt v-if="show.history === 'gantt'" />
              <HistoryCalendar v-else-if="show.history === 'calendar'" />
              <HistoryTimeline v-else />
            </div>
          </section>

          <section class="mt-12 border border-line bg-panel xl:hidden" aria-label="연락처"><ProfilePanel /></section>
        </div>
      </main>

      <!-- 오른쪽: 상세 (넓은 화면) -->
      <aside class="hidden w-80 shrink-0 flex-col border-l border-line bg-panel xl:flex" aria-label="상세 정보">
        <!-- 위: 상세 또는 안내 (내용이 길면 이 부분만 스크롤) -->
        <div class="scroll-thin min-h-0 flex-1 overflow-y-auto">
          <ProjectDetail v-if="selected" :project="selected" @close="close" />
          <template v-else>
            <p class="flex gap-2 border-b border-line p-4 text-sm leading-relaxed text-sub"><AppIcon name="info" class="mt-0.5 text-accent" /><span>왼쪽 목록이나 경력에서 작업목록을 클릭 시<br>상세화면이 여기에 노출됩니다.</span></p>
            <ProfilePanel />
          </template>
        </div>
        <!-- 아래: 상세가 열려 있을 때 연락처를 패널 하단에 고정 -->
        <div v-if="selected" class="shrink-0 border-t border-line"><ProfilePanel /></div>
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
