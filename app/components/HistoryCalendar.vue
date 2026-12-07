<script setup lang="ts">
// 경력 세로 달력형: 위에서 아래로 달이 흐르고, 긴 작업은 옆 레인에 세로 막대로 그린다
// 작업이 몰린 달은 칸이 길어지고, 아무 일도 없는 달은 접힌다
import { eras, kindLabel, type Era, type HistoryItem, type Kind } from '~/data/history'
import { visibleProjects } from '~/data/projects'

const { selectedRepo } = usePortfolio()
const years = useState<number>('years')
const linked = new Set(visibleProjects.map(p => p.repo))
const kinds = Object.keys(kindLabel) as Kind[]
const color = (kind: Kind) => ({ '--k': `var(--k-${kind})` })
const kindsOf = (it: HistoryItem) => [it.kind].flat()

// 날짜 글자를 달 번호로 바꾼다 (2015년 1월 = 2015 * 12)
const now = new Date()
const thisMonth = now.getFullYear() * 12 + now.getMonth()
function toMonth(text: string, isEnd: boolean) {
  if (text.includes('현재')) return thisMonth
  const [, y, m] = text.match(/(\d{4})(?:\.(\d{1,2}))?/) ?? []
  if (!y) return thisMonth
  // 달이 없으면 (예: '2022') 시작은 1월, 끝은 12월로 본다
  return Number(y) * 12 + (m ? Number(m) - 1 : isEnd ? 11 : 0)
}
function span(date: string) {
  const [a, b = a] = date.split(' - ')
  return { from: toMonth(a!, false), to: toMonth(b!, true) }
}
// 기간 옆에 붙는 개월 수. 달이 적혀 있지 않은 기간은 붙이지 않는다
function months(it: HistoryItem) {
  if (!it.date.includes('.')) return ''
  const { from, to } = span(it.date)
  return `${to - from + 1}개월`
}

interface Bar { it: HistoryItem; key: string; from: number; to: number; lane: number; top: number; bottom: number; ongoing: boolean }
type Row = { month: number; showYear: boolean } | { month: null }

function layout(era: Era, newest: boolean) {
  const bars: Bar[] = era.items.map(it => ({ it, key: it.title + it.date, ...span(it.date), lane: 0, top: 0, bottom: 0, ongoing: it.date.includes('현재') }))

  // 레인 나누기: 긴 작업부터 왼쪽 레인에 두고, 기간이 겹치지 않는 레인을 찾아 넣는다
  const lanes: Bar[][] = []
  for (const bar of [...bars].sort((a, b) => (b.to - b.from) - (a.to - a.from))) {
    let lane = lanes.findIndex(list => list.every(o => bar.to < o.from || bar.from > o.to))
    if (lane < 0) lane = lanes.push([]) - 1
    lanes[lane]!.push(bar)
    bar.lane = lane
  }

  // 줄 만들기: 작업이 시작하거나 끝나는 달만 줄로 두고, 사이가 비면 접힌 줄을 넣는다
  const marks = [...new Set(bars.flatMap(b => [b.from, b.to]))].sort((a, b) => newest ? b - a : a - b)
  const rows: Row[] = []
  const line = new Map<number, number>()
  marks.forEach((m, i) => {
    if (i && Math.abs(m - marks[i - 1]!) > 1) rows.push({ month: null })
    rows.push({ month: m, showYear: !i || Math.floor(m / 12) !== Math.floor(marks[i - 1]! / 12) })
    line.set(m, rows.length)
  })

  // 막대는 먼저 만나는 달에서 시작하고, 카드는 막대가 시작하는 줄에 놓는다
  const cells = new Map<number, Bar[]>()
  for (const bar of bars) {
    const a = line.get(newest ? bar.to : bar.from)!
    const b = line.get(newest ? bar.from : bar.to)!
    bar.top = a
    bar.bottom = b
    cells.set(a, [...(cells.get(a) ?? []), bar])
  }

  return {
    era,
    rows,
    bars,
    lanes: lanes.length,
    cells: [...cells].sort(([a], [b]) => a - b).map(([row, list]) => ({ row, list })),
    template: rows.map(r => r.month === null ? '1.5rem' : 'minmax(2.25rem, auto)').join(' '),
  }
}

const order = ref<'new' | 'old'>('new')
const orders = [{ key: 'new', label: '최신순' }, { key: 'old', label: '오래된순' }] as const
const blocks = computed(() => {
  const newest = order.value === 'new'
  return (newest ? eras : [...eras].reverse()).map(era => layout(era, newest))
})

// 카드에 마우스를 올리면 해당 막대를 강조한다
const hover = ref<string | null>(null)
const isOn = (bar: Bar) => hover.value === bar.key || (!!bar.it.repo && selectedRepo.value === bar.it.repo)
// 마우스를 올린 작업이 이 회사 안에 있으면 나머지를 흐리게 한다
const isFocus = (bars: Bar[]) => bars.some(bar => bar.key === hover.value)
// 마우스를 올린 작업의 수행 기간에 들어가는 달은 글자를 밝게 한다
const hovered = computed(() => blocks.value.flatMap(b => b.bars).find(bar => bar.key === hover.value))
const inRange = (month: number) => !!hovered.value && month >= hovered.value.from && month <= hovered.value.to
const barStyle = (bar: Bar) => {
  const list = kindsOf(bar.it).map(k => `var(--k-${k})`)
  return {
    gridRow: `${bar.top} / ${bar.bottom + 1}`,
    gridColumn: bar.lane + 2,
    background: list.length > 1 ? `linear-gradient(to bottom, ${list.join(', ')})` : list[0],
  }
}

// 스크롤 연출: 화면에 들어오면 나타나고, 위로 올리면 다시 사라진다
const root = ref<HTMLElement | null>(null)
const ready = ref(false)
let items: HTMLElement[] = []
let frame = 0
function collect() {
  items = [...(root.value?.querySelectorAll<HTMLElement>('.reveal') ?? [])]
}
function measure() {
  frame = 0
  const r = root.value?.getBoundingClientRect()
  if (!r) return
  const end = r.bottom <= innerHeight
  const line = innerHeight * 0.85
  for (const el of items) el.classList.toggle('is-in', end || el.getBoundingClientRect().top < line)
}
const onScroll = () => { frame ||= requestAnimationFrame(measure) }
watch(order, () => nextTick(() => { collect(); measure() }))

onMounted(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  ready.value = true
  collect()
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

    <ol class="mt-10 space-y-14">
      <li v-for="b in blocks" :key="b.era.company + b.era.period">
        <!-- 회사 -->
        <div class="reveal relative">
          <span class="ghost pointer-events-none absolute -top-8 right-0 hidden select-none font-black leading-none sm:block" aria-hidden="true">{{ b.era.period.slice(0, 4) }}</span>
          <p class="relative font-mono text-sm text-accent">{{ b.era.period }}</p>
          <h3 class="relative mt-1 flex flex-wrap items-center gap-2 text-2xl font-extrabold sm:text-3xl">
            {{ b.era.company }}
            <span class="rounded-full border border-line px-2.5 py-0.5 text-xs font-medium text-sub">{{ b.era.type }}</span>
            <span v-if="b.era.current" class="rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-on-accent">재직 중</span>
          </h3>
          <p v-if="b.era.note" class="relative mt-1.5 text-sm text-sub">{{ b.era.note }}</p>
        </div>

        <!-- 달력: 왼쪽부터 달 / 막대 레인 / 작업 카드 -->
        <div class="cal mt-5" :data-focus="isFocus(b.bars) || undefined" :style="{ gridTemplateColumns: `var(--label) repeat(${b.lanes}, .5rem) minmax(0, 1fr)`, gridTemplateRows: b.template }">
          <template v-for="(row, i) in b.rows" :key="i">
            <div v-if="row.month !== null" class="month" :data-on="inRange(row.month) || undefined" :style="{ gridRow: i + 1 }">
              <span v-if="row.showYear" class="year">{{ Math.floor(row.month / 12) }}</span>
              <span>{{ String(row.month % 12 + 1).padStart(2, '0') }}월</span>
            </div>
            <div v-else class="fold" :style="{ gridRow: i + 1 }" aria-hidden="true">⋮</div>
            <span v-if="row.month !== null" class="guide" :style="{ gridRow: i + 1 }" aria-hidden="true" />
          </template>

          <span v-for="bar in b.bars" :key="bar.key" class="bar reveal" :data-on="isOn(bar) || undefined" :data-ongoing="bar.ongoing || undefined" :style="barStyle(bar)" aria-hidden="true" />

          <ul v-for="c in b.cells" :key="c.row" class="cell" :style="{ gridRow: c.row }">
            <li v-for="bar in c.list" :id="bar.it.repo && linked.has(bar.it.repo) ? `h-${bar.it.repo}` : undefined" :key="bar.key" class="reveal" :data-on="isOn(bar) || undefined" @mouseenter="hover = bar.key" @mouseleave="hover = null">
              <details v-if="bar.it.group" class="group">
                <summary class="card cursor-pointer list-none hover:bg-hover [&::-webkit-details-marker]:hidden">
                  <span v-for="k in kindsOf(bar.it)" :key="k" class="pill" :style="color(k)">{{ kindLabel[k] }}</span>
                  <span class="title">{{ bar.it.title }} <span class="text-sub">{{ bar.it.group.length }}곳</span></span>
                  <span class="when">{{ bar.it.date }}<template v-if="months(bar.it)"> · {{ months(bar.it) }}</template></span>
                  <AppIcon name="chevron" class="ml-auto text-sub transition-transform group-open:rotate-180" />
                </summary>
                <ul class="flex flex-wrap gap-1.5 px-3 pb-3 pt-1">
                  <li v-for="g in bar.it.group" :key="g" class="rounded-md bg-hover px-2 py-1 text-xs">{{ g }}</li>
                </ul>
              </details>

              <button v-else-if="bar.it.repo && linked.has(bar.it.repo)" type="button" class="card w-full text-left" :class="selectedRepo === bar.it.repo ? 'bg-hover ring-1 ring-accent' : 'hover:bg-hover'" :aria-current="selectedRepo === bar.it.repo || undefined" @click="selectedRepo = bar.it.repo ?? null">
                <span v-for="k in kindsOf(bar.it)" :key="k" class="pill" :style="color(k)">{{ kindLabel[k] }}</span>
                <span class="title">{{ bar.it.title }}<span v-if="bar.it.outsource" class="outsource">외주 · {{ bar.it.outsource }}</span></span>
                <span class="when">{{ bar.it.date }}<template v-if="months(bar.it)"> · {{ months(bar.it) }}</template></span>
                <AppIcon name="arrow" class="ml-auto text-sub" />
                <span class="sr-only">작업물 상세 보기</span>
              </button>

              <div v-else class="card">
                <span v-for="k in kindsOf(bar.it)" :key="k" class="pill" :style="color(k)">{{ kindLabel[k] }}</span>
                <span class="title">{{ bar.it.title }}<span v-if="bar.it.outsource" class="outsource">외주 · {{ bar.it.outsource }}</span></span>
                <span class="when">{{ bar.it.date }}<template v-if="months(bar.it)"> · {{ months(bar.it) }}</template></span>
              </div>
            </li>
          </ul>
        </div>
      </li>
    </ol>
  </div>
</template>

<style scoped>
.cal { --label: 3.25rem; display: grid; column-gap: .375rem; }
@media (min-width: 40rem) { .cal { --label: 4.5rem; column-gap: .5rem; } }

/* 달 표시와 가로 안내선 */
.month { grid-column: 1; display: flex; flex-direction: column; padding-top: .5rem; font-family: var(--font-mono); font-size: .75rem; line-height: 1.2; color: var(--sub); }
.year { font-weight: 700; color: var(--accent); }
.month { transition: color .2s; }
.month[data-on] { color: var(--ink); font-weight: 600; }
.fold { grid-column: 1; align-self: center; padding-left: .75rem; font-size: .75rem; line-height: 1; color: var(--line); }
.guide { grid-column: 1 / -1; border-top: 1px dashed var(--line); opacity: .7; }

/* 막대: 기간만큼 세로로 늘어난다 */
.bar { position: relative; z-index: 1; margin-block: .5rem; border-radius: 9999px; opacity: .85; transform-origin: top; }
/* 강조와 진행 중 표시는 data 속성으로 한다. class로 하면 Vue가 다시 그릴 때 스크롤 연출 클래스(is-in)를 지워 버린다 */
.bar { transition: transform .7s cubic-bezier(.2, .7, .2, 1), opacity .3s, box-shadow .2s; }
.bar[data-on] { opacity: 1; box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 35%, transparent); }
/* 마우스를 올리면 같은 회사의 다른 막대와 카드는 살짝 흐려진다 */
.cal[data-focus] .bar.is-in:not([data-on]) { opacity: .5; }
.cal[data-focus] .cell li.is-in:not([data-on]) { opacity: .65; }
/* 지금도 하는 일은 위쪽 끝이 깜빡인다 */
.bar[data-ongoing]::before { content: ''; position: absolute; left: 50%; top: -.25rem; width: .75rem; height: .75rem; translate: -50% 0; border-radius: 9999px; background: inherit; animation: ping 1.6s cubic-bezier(0, 0, .2, 1) infinite; }
@keyframes ping { 75%, 100% { transform: scale(2); opacity: 0; } }

/* 카드 */
.cell { grid-column: -2; position: relative; z-index: 1; display: flex; flex-direction: column; gap: .125rem; padding-block: .25rem; }
.card { display: flex; flex-wrap: wrap; align-items: center; column-gap: .5rem; row-gap: .25rem; border-radius: .5rem; padding: .5rem .75rem; }
.title { min-width: 0; font-weight: 500; }
.when { font-family: var(--font-mono); font-size: .75rem; color: var(--sub); white-space: nowrap; }
.pill { flex-shrink: 0; border-radius: 9999px; padding: .125rem .625rem; font-size: .75rem; font-weight: 600; color: var(--k); background: color-mix(in srgb, var(--k) 13%, transparent); }
.outsource { margin-left: .5rem; display: inline-block; border: 1px dashed var(--line); border-radius: .375rem; padding: 0 .375rem; font-size: .75rem; font-weight: 500; color: var(--sub); white-space: nowrap; }
.ghost { font-size: clamp(4rem, 8vw, 7.5rem); color: transparent; -webkit-text-stroke: 1.5px var(--line); }

/* 스크롤 연출 */
.reveal:not(.bar) { transition: opacity .6s ease, transform .6s cubic-bezier(.2, .7, .2, 1); }
.ready .reveal:not(.is-in):not(.bar) { opacity: 0; transform: translateY(1.25rem); }
.ready .bar:not(.is-in) { transform: scaleY(0); opacity: 0; }
.ghost { transition: transform .9s cubic-bezier(.2, .7, .2, 1), opacity .9s; }
.ready .reveal:not(.is-in) > .ghost { transform: translateX(3rem); opacity: 0; }
</style>
