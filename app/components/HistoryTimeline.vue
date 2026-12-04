<script setup lang="ts">
import { eras, kindLabel, type HistoryItem, type Kind } from '~/data/history'
import { visibleProjects } from '~/data/projects'

const { selectedRepo } = usePortfolio()
const years = useState<number>('years')
// 화면에 보이는 작업물만 눌러서 열 수 있다
const linked = new Set(visibleProjects.map(p => p.repo))
const kinds = Object.keys(kindLabel) as Kind[]
const color = (kind: Kind) => ({ '--k': `var(--k-${kind})` })
// 종류가 하나든 여러 개든 목록으로 바꾼다. 점 색은 첫 번째 종류를 따른다
const kindsOf = (it: HistoryItem) => [it.kind].flat()

// 정렬: 데이터는 최신순으로 적혀 있고, 오래된순이면 회사와 작업을 모두 뒤집는다
const order = ref<'new' | 'old'>('new')
const orders = [{ key: 'new', label: '최신순' }, { key: 'old', label: '오래된순' }] as const
const sorted = computed(() => order.value === 'new'
  ? eras
  : [...eras].reverse().map(era => ({ ...era, items: [...era.items].reverse() })))
watch(order, () => nextTick(measure))

const root = ref<HTMLElement | null>(null)
const rail = ref<HTMLElement | null>(null)
const progress = ref(0)
const ready = ref(false)
let items: HTMLElement[] = []
let frame = 0

// 스크롤할 때마다 위치를 보고 나타내거나 되돌린다 (위로 올리면 반대로 사라진다)
function measure() {
  frame = 0
  const r = rail.value?.getBoundingClientRect()
  if (!r) return
  // 경력 끝이 화면 안에 들어오면 더 내려갈 수 없으니 모두 보여 준다
  const end = r.bottom <= innerHeight
  progress.value = end ? 1 : Math.min(1, Math.max(0, (innerHeight * 0.6 - r.top) / r.height))
  const line = innerHeight * 0.8
  for (const el of items) el.classList.toggle('is-in', end || el.getBoundingClientRect().top < line)
}
const onScroll = () => { frame ||= requestAnimationFrame(measure) }

onMounted(() => {
  // 움직임 줄이기 설정이면 처음부터 모두 보여 준다
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    progress.value = 1
    return
  }
  ready.value = true
  items = [...(root.value?.querySelectorAll<HTMLElement>('.reveal') ?? [])]
  // 넓은 화면에서는 main 안에서 스크롤되므로 capture로 모두 받는다
  addEventListener('scroll', onScroll, { capture: true, passive: true })
  addEventListener('resize', onScroll)
  measure()
})
onUnmounted(() => {
  removeEventListener('scroll', onScroll, { capture: true })
  removeEventListener('resize', onScroll)
  cancelAnimationFrame(frame)
})
</script>

<template>
  <div ref="root" :class="{ ready }">
    <h2 id="history-title" class="text-[clamp(1.75rem,4vw,2.75rem)] font-extrabold tracking-tight">경력 <span class="text-sub">({{ years }}년)</span></h2>
    <div class="mt-5 flex flex-wrap items-center justify-between gap-3">
      <ul class="flex flex-wrap gap-2" aria-label="작업 종류">
        <li v-for="k in kinds" :key="k" class="pill" :style="color(k)">{{ kindLabel[k] }}</li>
      </ul>
      <div class="flex rounded-lg border border-line p-1" role="group" aria-label="정렬">
        <button v-for="o in orders" :key="o.key" type="button" class="h-8 rounded-md px-3 text-sm" :class="order === o.key ? 'bg-hover font-semibold' : 'text-sub'" :aria-pressed="order === o.key" @click="order = o.key">{{ o.label }}</button>
      </div>
    </div>

    <ol ref="rail" class="relative mt-12 pl-10 sm:pl-14">
      <!-- 세로선: 회색 바탕 위에 스크롤만큼 파란 선이 채워진다 -->
      <span class="absolute bottom-0 left-3.75 top-2 w-0.5 bg-line sm:left-5.75" aria-hidden="true">
        <span class="absolute inset-0 origin-top bg-accent" :style="{ transform: `scaleY(${progress})` }" />
      </span>

      <li v-for="era in sorted" :key="era.company + era.period" class="reveal relative pb-16 last:pb-2">
        <span class="era-dot absolute -left-10 -top-1 grid size-8 place-items-center rounded-full border-2 border-accent bg-panel text-accent sm:-left-14 sm:size-12" aria-hidden="true">
          <span v-if="era.current" class="absolute inset-0 animate-ping rounded-full bg-accent/30" />
          <span class="size-2.5 rounded-full bg-current sm:size-3.5" />
        </span>
        <span class="ghost pointer-events-none absolute -top-6 right-0 hidden select-none font-black leading-none sm:block" aria-hidden="true">{{ era.period.slice(0, 4) }}</span>

        <div class="relative">
          <p class="font-mono text-sm text-accent">{{ era.period }}</p>
          <h3 class="mt-1 flex flex-wrap items-center gap-2 text-2xl font-extrabold sm:text-3xl">
            {{ era.company }}
            <span class="rounded-full border border-line px-2.5 py-0.5 text-xs font-medium text-sub">{{ era.type }}</span>
            <span v-if="era.current" class="rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-on-accent">재직 중</span>
          </h3>
          <p v-if="era.note" class="mt-1.5 text-sm text-sub">{{ era.note }}</p>
        </div>

        <ul class="relative mt-5 space-y-1">
          <li v-for="it in era.items" :id="it.repo && linked.has(it.repo) ? `h-${it.repo}` : undefined" :key="it.title" class="reveal relative">
            <span class="dot absolute -left-7.25 top-3.75 size-2.5 rounded-full ring-4 ring-panel sm:-left-9.25" :style="{ background: `var(--k-${kindsOf(it)[0]})` }" aria-hidden="true" />

            <details v-if="it.group" class="group">
              <summary class="row cursor-pointer list-none hover:bg-hover [&::-webkit-details-marker]:hidden">
                <span class="date">{{ it.date }}</span>
                <span v-for="k in kindsOf(it)" :key="k" class="pill" :style="color(k)">{{ kindLabel[k] }}</span>
                <span class="min-w-0 flex-1 font-medium">{{ it.title }} <span class="text-sub">{{ it.group.length }}곳</span></span>
                <AppIcon name="chevron" class="text-sub transition-transform group-open:rotate-180" />
              </summary>
              <ul class="flex flex-wrap gap-1.5 px-3 pb-3 pt-1">
                <li v-for="g in it.group" :key="g" class="rounded-md bg-hover px-2 py-1 text-xs">{{ g }}</li>
              </ul>
            </details>

            <button v-else-if="it.repo && linked.has(it.repo)" type="button" class="row w-full text-left" :class="selectedRepo === it.repo ? 'bg-hover ring-1 ring-accent' : 'hover:bg-hover'" :aria-current="selectedRepo === it.repo || undefined" @click="selectedRepo = it.repo ?? null">
              <span class="date">{{ it.date }}</span>
              <span v-for="k in kindsOf(it)" :key="k" class="pill" :style="color(k)">{{ kindLabel[k] }}</span>
              <span class="min-w-0 flex-1 font-medium">{{ it.title }}<span v-if="it.outsource" class="outsource">외주 · {{ it.outsource }}</span></span>
              <AppIcon name="arrow" class="text-sub" />
              <span class="sr-only">작업물 상세 보기</span>
            </button>

            <div v-else class="row">
              <span class="date">{{ it.date }}</span>
              <span v-for="k in kindsOf(it)" :key="k" class="pill" :style="color(k)">{{ kindLabel[k] }}</span>
              <span class="min-w-0 flex-1 font-medium">{{ it.title }}<span v-if="it.outsource" class="outsource">외주 · {{ it.outsource }}</span></span>
            </div>
          </li>
        </ul>
      </li>
    </ol>
  </div>
</template>

<style scoped>
.row { display: flex; flex-wrap: wrap; align-items: center; column-gap: .75rem; row-gap: .25rem; border-radius: .5rem; padding: .625rem .75rem; }
.date { width: 100%; flex-shrink: 0; font-family: var(--font-mono); font-size: .75rem; color: var(--sub); }
@media (min-width: 40rem) { .date { width: 9.5rem; } }
.pill { flex-shrink: 0; border-radius: 9999px; padding: .125rem .625rem; font-size: .75rem; font-weight: 600; color: var(--k); background: color-mix(in srgb, var(--k) 13%, transparent); }
.outsource { margin-left: .5rem; display: inline-block; border: 1px dashed var(--line); border-radius: .375rem; padding: 0 .375rem; font-size: .75rem; font-weight: 500; color: var(--sub); white-space: nowrap; }
.ghost { font-size: clamp(4rem, 8vw, 7.5rem); color: transparent; -webkit-text-stroke: 1.5px var(--line); }

/* 스크롤 연출: 화면에 들어오기 전에는 흐리게, 들어오면 제자리로 */
.reveal { transition: opacity .6s ease, transform .6s cubic-bezier(.2, .7, .2, 1); }
.ready .reveal:not(.is-in) { opacity: 0; transform: translateY(1.5rem); }
.era-dot, .dot { transition: transform .5s .15s cubic-bezier(.3, 1.6, .5, 1), background-color .4s, border-color .4s, color .4s; }
.ready .reveal:not(.is-in) > .era-dot { transform: scale(.5); border-color: var(--line); color: var(--line); }
.ready .reveal:not(.is-in) > .dot { transform: scale(0); }
.ghost { transition: transform .9s cubic-bezier(.2, .7, .2, 1), opacity .9s; }
.ready .reveal:not(.is-in) > .ghost { transform: translateX(3rem); opacity: 0; }
</style>
