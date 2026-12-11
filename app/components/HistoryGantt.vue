<script setup lang="ts">
// 경력 가로 막대형(간트): 회사마다 기간 축을 따로 두고, 작업마다 기간만큼 막대를 그린다
// 넓은 화면: 막대를 위쪽에 겹치지 않게 모아 두고, 막대에서 세로줄을 내려 아래 작업 이름과 잇는다
// 좁은 화면: 작업마다 막대 한 줄 + 이름 한 줄로 쌓는다
import { eras, kindLabel, monthsOf, spanOf, type Era, type HistoryItem, type Kind } from '~/data/history'
import { visibleProjects } from '~/data/projects'

const { selectedRepo } = usePortfolio()
const years = useState<number>('years')
const linked = new Set(visibleProjects.map(p => p.repo))
const kinds = Object.keys(kindLabel) as Kind[]
const color = (kind: Kind) => ({ '--k': `var(--k-${kind})` })
const kindsOf = (it: HistoryItem) => [it.kind].flat()

interface Row { it: HistoryItem; key: string; from: number; to: number; ongoing: boolean; lane: number }

function layout(era: Era, newest: boolean) {
  const rows: Row[] = era.items.map(it => ({ it, key: it.title + it.date, ...spanOf(it.date), ongoing: it.date.includes('현재'), lane: 0 }))
  const period = spanOf(era.period)
  const start = Math.min(period.from, ...rows.map(r => r.from))
  const end = Math.max(period.to, ...rows.map(r => r.to))
  const total = end - start + 1
  const pos = (m: number) => `${((m - start) / total) * 100}%`

  // 막대 모으기: 먼저 시작한 작업부터, 앞 막대와 한 달 이상 떨어진 줄에 넣는다
  const lanes: number[] = []
  for (const row of [...rows].sort((a, b) => a.from - b.from || (b.to - b.from) - (a.to - a.from))) {
    let lane = lanes.findIndex(last => last + 1 < row.from)
    if (lane < 0) lane = lanes.push(0) - 1
    lanes[lane] = row.to
    row.lane = lane
  }

  return {
    era,
    rows: newest ? rows : [...rows].reverse(),
    lanes: lanes.length,
    start,
    end,
    total,
    pos,
    // 막대 위치와 길이 (축 전체를 100%로 본다)
    place: (from: number, to: number) => ({ left: pos(from), width: `${((to - from + 1) / total) * 100}%` }),
    // 축 위의 비율 (0 ~ 1)
    frac: (m: number) => (m - start) / total,
  }
}
type Block = ReturnType<typeof layout>

// 축: 윗줄은 연도, 아랫줄은 달 (달 글자는 연도처럼 세로선 바로 옆에 쓴다. 좁은 화면에서는 달 줄을 숨긴다)
// 칸이 좁으면 달 글자를 2·3·6달마다만 쓴다
const chartWidth = ref(900)
function ticksOf(b: Block) {
  const perMonth = chartWidth.value / b.total
  const step = [1, 2, 3, 6].find(s => perMonth * s >= 24) ?? 12
  const years: { left: string; label: string; end: boolean }[] = []
  const months: { left: string; line: string; label: string }[] = []
  let lastYearAt = -Infinity
  for (let m = b.start; m <= b.end; m++) {
    const month = m % 12
    const at = (m - b.start) * perMonth
    // 연도: 1월마다, 그리고 맨 앞. 앞 연도 글자와 너무 붙으면 맨 앞 글자를 뺀다
    if (month === 0 || m === b.start) {
      if (at - lastYearAt < 40) years.pop()
      years.push({ left: b.pos(m), label: String(Math.floor(m / 12)), end: chartWidth.value - at < 40 })
      lastYearAt = at
    }
    if (month % step === 0) months.push({ left: b.pos(m), line: b.pos(m), label: String(month + 1).padStart(2, '0') })
  }
  return { years, months }
}

const order = ref<'new' | 'old'>('new')
const orders = [{ key: 'new', label: '최신순' }, { key: 'old', label: '오래된순' }] as const
const blocks = computed(() => {
  const newest = order.value === 'new'
  return (newest ? eras : [...eras].reverse()).map(era => layout(era, newest))
})

// 마우스를 올린 작업: 막대를 강조하고, 같은 회사의 나머지는 살짝 흐리게, 수행 기간은 세로 띠로 보여 준다
const hover = ref<string | null>(null)
const isOn = (row: Row) => hover.value === row.key || (!!row.it.repo && selectedRepo.value === row.it.repo)
const hoveredIn = (rows: Row[]) => rows.find(row => row.key === hover.value)
const firstKind = (row: Row) => `var(--k-${kindsOf(row.it)[0]})`
const barStyle = (b: Block, row: Row) => {
  const list = kindsOf(row.it).map(k => `var(--k-${k})`)
  // --c: 강조 고리 색 (작업 종류 색. 여러 종류면 첫 번째)
  return { ...b.place(row.from, row.to), '--c': list[0], background: list.length > 1 ? `linear-gradient(to right, ${list.join(', ')})` : list[0] }
}
// 작업 이름은 막대 시작점 아래에 둔다. 막대가 오른쪽 절반에서 시작하면 막대 끝에 맞춰 오른쪽 정렬한다
const isFlip = (b: Block, row: Row) => b.frac(row.from) > 0.5
const labelStyle = (b: Block, row: Row) => ({
  '--l': `${b.frac(row.from) * 100}%`,
  '--r': `${(1 - b.frac(row.to + 1)) * 100}%`,
})

// 연결선: 위쪽 막대 끝에서 아래 작업 이름까지의 위치를 재서 그린다 (넓은 화면에서만)
const root = ref<HTMLElement | null>(null)
const lines = ref<Record<string, { x: number; y1: number; y2: number }>>({})
function drawLines() {
  const next: typeof lines.value = {}
  const width = root.value?.querySelector<HTMLElement>('.chart')?.clientWidth
  if (width) chartWidth.value = width
  for (const chart of root.value?.querySelectorAll<HTMLElement>('.chart') ?? []) {
    const lanes = chart.querySelector<HTMLElement>('.lanes')
    if (!lanes || !lanes.offsetParent) continue // 좁은 화면이면 모아 둔 막대가 숨어 있다
    for (const bar of lanes.querySelectorAll<HTMLElement>('.bar')) {
      const key = bar.dataset.key!
      const row = chart.querySelector<HTMLElement>(`.row[data-key="${CSS.escape(key)}"]`)
      const label = row?.querySelector<HTMLElement>('.label')
      if (!row || !label) continue
      // 화면 연출(transform)에 흔들리지 않도록 offset 값으로 잰다
      const flip = label.classList.contains('flip')
      next[key] = {
        x: lanes.offsetLeft + bar.offsetLeft + (flip ? bar.offsetWidth - 3 : 3),
        y1: lanes.offsetTop + bar.offsetTop + bar.offsetHeight,
        // 이름 첫 줄 가운데까지 내려와 동그라미로 끝난다
        y2: row.offsetTop + label.offsetTop + Math.min(label.offsetHeight / 2, 18),
      }
    }
  }
  lines.value = next
}
const leaderStyle = (row: Row) => {
  const l = lines.value[row.key]!
  return { left: `${l.x}px`, top: `${l.y1}px`, height: `${l.y2 - l.y1}px`, '--c': firstKind(row) }
}

// 스크롤 연출: 화면에 들어오면 나타나고, 위로 올리면 다시 사라진다
const ready = ref(false)
let items: HTMLElement[] = []
let frame = 0
function collect() {
  items = [...(root.value?.querySelectorAll<HTMLElement>('.reveal') ?? [])]
}
function syncLines() {
  // 연결선은 이어진 작업 줄이 나타날 때 함께 나타난다
  for (const line of root.value?.querySelectorAll<HTMLElement>('.leader') ?? []) {
    const row = root.value?.querySelector(`.row[data-key="${CSS.escape(line.dataset.key!)}"]`)
    line.classList.toggle('is-in', !!row?.classList.contains('is-in'))
  }
}
function measure() {
  frame = 0
  const r = root.value?.getBoundingClientRect()
  if (!r) return
  const end = r.bottom <= innerHeight
  const line = innerHeight * 0.85
  for (const el of items) el.classList.toggle('is-in', end || el.getBoundingClientRect().top < line)
  syncLines()
}
function showAll() {
  for (const el of items) el.classList.add('is-in')
  syncLines()
}
const onScroll = () => { frame ||= requestAnimationFrame(measure) }

// 정렬을 바꾸거나 크기가 바뀌면 (창 크기, 묶음 펼치기, 글꼴 로딩) 연결선을 다시 그린다
let observer: ResizeObserver | null = null
async function relayout() {
  await nextTick()
  drawLines()
  await nextTick()
  collect()
  if (ready.value) measure()
  else showAll()
}
watch(order, relayout)

onMounted(() => {
  observer = new ResizeObserver(() => relayout())
  if (root.value) observer.observe(root.value)
  // 움직임 줄이기 설정이면 처음부터 모두 보여 준다
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    ready.value = true
    addEventListener('scroll', onScroll, { capture: true, passive: true })
    addEventListener('resize', onScroll)
  }
  relayout()
})
onUnmounted(() => {
  observer?.disconnect()
  removeEventListener('scroll', onScroll, { capture: true })
  removeEventListener('resize', onScroll)
  cancelAnimationFrame(frame)
})
</script>

<template>
  <div ref="root" class="gantt" :class="{ ready }">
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
      <li v-for="b in blocks" :key="b.era.company + b.era.period" :data-focus="hoveredIn(b.rows) ? true : undefined">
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

        <div class="chart mt-5">
          <!-- 연도 세로선, 막대와 이름을 잇는 연결선 -->
          <div class="overlay" aria-hidden="true">
            <span v-for="t in ticksOf(b).months" :key="t.line" class="grid-line month-line" :style="{ left: t.line }" />
            <span v-for="t in ticksOf(b).years" :key="t.left" class="grid-line year" :style="{ left: t.left }" />
            <span v-for="row in b.rows.filter(r => lines[r.key])" :key="row.key" class="leader" :data-key="row.key" :data-on="isOn(row) || undefined" :style="leaderStyle(row)" />
          </div>

          <!-- 기간 축 -->
          <div class="axis" aria-hidden="true">
            <div class="years">
              <span v-for="t in ticksOf(b).years" :key="t.left" class="tick" :class="{ end: t.end }" :style="{ left: t.left }">{{ t.label }}</span>
            </div>
            <div class="months">
              <span v-for="t in ticksOf(b).months" :key="t.left" class="month" :style="{ left: t.left }">{{ t.label }}</span>
            </div>
          </div>

          <!-- 넓은 화면: 막대를 겹치지 않게 몇 줄로 모은다 -->
          <div class="lanes" :style="{ height: `calc(${b.lanes} * 1rem - .5rem)` }" aria-hidden="true">
            <span v-for="row in b.rows" :key="row.key" class="bar reveal" :data-key="row.key" :data-on="isOn(row) || undefined" :data-ongoing="row.ongoing || undefined" :style="{ ...barStyle(b, row), top: `${row.lane}rem` }" @mouseenter="hover = row.key" @mouseleave="hover = null" />
          </div>

          <!-- 작업 -->
          <ul class="rows">
            <li v-for="row in b.rows" :id="row.it.repo && linked.has(row.it.repo) ? `h-${row.it.repo}` : undefined" :key="row.key" class="reveal row" :data-key="row.key" :data-on="isOn(row) || undefined" @mouseenter="hover = row.key" @mouseleave="hover = null">
              <!-- 좁은 화면: 작업마다 막대 한 줄 -->
              <div class="track" aria-hidden="true">
                <span class="bar" :data-on="isOn(row) || undefined" :data-ongoing="row.ongoing || undefined" :style="barStyle(b, row)" />
              </div>
              <div class="label" :class="{ flip: isFlip(b, row) }" :style="labelStyle(b, row)">
                <details v-if="row.it.group" class="group min-w-0">
                  <summary class="card cursor-pointer list-none hover:bg-hover [&::-webkit-details-marker]:hidden">
                    <span v-for="k in kindsOf(row.it)" :key="k" class="pill" :style="color(k)">{{ kindLabel[k] }}</span>
                    <span class="title">{{ row.it.title }} <span class="text-sub">{{ row.it.group.length }}곳</span></span>
                    <span class="when">{{ row.it.date }}<template v-if="monthsOf(row.it.date)"> · {{ monthsOf(row.it.date) }}</template></span>
                    <AppIcon name="chevron" class="ml-auto text-sub transition-transform group-open:rotate-180" />
                  </summary>
                  <ul class="flex flex-wrap gap-1.5 px-3 pb-3 pt-1">
                    <li v-for="g in row.it.group" :key="g" class="rounded-md bg-hover px-2 py-1 text-xs">{{ g }}</li>
                  </ul>
                </details>

                <button v-else-if="row.it.repo && linked.has(row.it.repo)" type="button" class="card w-full text-left" :class="selectedRepo === row.it.repo ? 'bg-hover ring-1 ring-accent' : 'hover:bg-hover'" :aria-current="selectedRepo === row.it.repo || undefined" @click="selectedRepo = row.it.repo ?? null">
                  <span v-for="k in kindsOf(row.it)" :key="k" class="pill" :style="color(k)">{{ kindLabel[k] }}</span>
                  <span class="title">{{ row.it.title }}<span v-if="row.it.outsource" class="outsource">외주 · {{ row.it.outsource }}</span></span>
                  <span class="when">{{ row.it.date }}<template v-if="monthsOf(row.it.date)"> · {{ monthsOf(row.it.date) }}</template></span>
                  <AppIcon name="arrow" class="ml-auto text-sub" />
                  <span class="sr-only">작업물 상세 보기</span>
                </button>

                <div v-else class="card">
                  <span v-for="k in kindsOf(row.it)" :key="k" class="pill" :style="color(k)">{{ kindLabel[k] }}</span>
                  <span class="title">{{ row.it.title }}<span v-if="row.it.outsource" class="outsource">외주 · {{ row.it.outsource }}</span></span>
                  <span class="when">{{ row.it.date }}<template v-if="monthsOf(row.it.date)"> · {{ monthsOf(row.it.date) }}</template></span>
                </div>
              </div>
            </li>
          </ul>

          <!-- 마우스를 올린 작업의 기간 띠: 이름 칸 바탕에 가리지 않도록 맨 앞에 옅게 깐다 -->
          <div class="overlay front" aria-hidden="true">
            <span v-if="hoveredIn(b.rows)" class="band" :style="b.place(hoveredIn(b.rows)!.from, hoveredIn(b.rows)!.to)" />
          </div>
        </div>
      </li>
    </ol>
  </div>
</template>

<style scoped>
/* 이 영역의 폭을 보고 배치를 바꾼다 (화면 폭이 아니라 가운데 영역 폭 기준) */
.gantt { container-type: inline-size; }
.chart { position: relative; }
.overlay { position: absolute; inset: 0; pointer-events: none; }
.overlay.front { z-index: 2; }

/* 좁은 화면: 작업마다 막대 한 줄 + 이름 한 줄 */
.lanes { display: none; position: relative; margin-top: .75rem; }
/* 이름이 위, 막대가 아래. 줄 사이 점선은 잘 보이도록 글자색을 섞어 밝게 */
.row { position: relative; display: flex; flex-direction: column; padding: .625rem 0 .875rem; border-bottom: 1px dashed color-mix(in srgb, var(--sub) 40%, transparent); }
.track { position: relative; order: 2; height: .5rem; margin-top: .375rem; }
.label { position: relative; }
.label .card { padding: .375rem .625rem; }

/* 넓은 화면: 막대는 위에 모으고, 이름은 막대 시작점 아래로 옮긴다 */
@container (min-width: 40rem) {
  .lanes { display: block; }
  .rows { margin-top: .75rem; }
  .row { padding: 0; border-bottom: 0; }
  .row .track { display: none; }
  /* 이름 칸은 바탕색을 깔아서, 뒤로 지나가는 다른 연결선을 가린다 */
  /* 이름 칸은 글자 길이만큼만 차지한다 (꽉 채우면 뒤로 지나가는 연결선이 줄마다 끊겨 보인다) */
  /* 선과 동그라미가 이름 앞에 오도록 막대 시작점에서 조금 띄운다 */
  .label { width: fit-content; max-width: calc(100% - var(--l) - .75rem); margin: .25rem 0 0 calc(var(--l) + .75rem); border-radius: .5rem; background: var(--panel); }
  .label.flip { max-width: calc(100% - var(--r) - .75rem); margin-left: auto; margin-right: calc(var(--r) + .75rem); }
  .label.flip .card { justify-content: flex-end; text-align: right; }
  .label.flip .card > .ml-auto { margin-left: 0; }
}
.leader { position: absolute; width: 0; border-left: 2px solid color-mix(in srgb, var(--c) 45%, transparent); transition: opacity .6s, border-color .2s; }
.leader[data-on] { border-left-color: var(--c); }
/* 선이 끝나는 곳(작업 이름 앞)에 동그라미 */
.leader::before { content: ''; position: absolute; top: 100%; left: -1px; width: .5rem; height: .5rem; translate: -50% -50%; border-radius: 9999px; background: var(--c); box-shadow: 0 0 0 2px var(--panel); opacity: .85; transition: opacity .2s, box-shadow .2s; }
/* 강조할 때는 막대와 같은 고리를 두른다 */
.leader[data-on]::before { opacity: 1; box-shadow: 0 0 0 2px var(--panel), 0 0 0 5px color-mix(in srgb, var(--c) 35%, transparent); }
.ready .leader:not(.is-in) { opacity: 0; }

/* 축 */
.axis { position: relative; background: var(--panel); border-bottom: 1px solid var(--line); font-family: var(--font-mono); font-size: .6875rem; line-height: 1; white-space: nowrap; }
/* 좁은 화면만: 스크롤해도 연도 줄이 상단 머리글(3.5rem) 아래에 붙어 있다 (회사 구간 안에서만)
   축 아래 여백(4rem)만큼 일찍 풀린다. 마지막 줄이 축 밑으로 들어올 때 축도 같이 밀려 올라간다
   그 여백은 바로 아래 작업 목록에 같은 만큼 음수 여백을 줘서 화면에서는 없앤다 */
@container (width < 40rem) {
  .axis { position: sticky; top: 3.5rem; z-index: 3; margin-bottom: 4rem; }
  .rows { margin-top: -4rem; }
}
/* 1024px 이상은 머리글 밖의 가운데 영역이 스크롤되므로 (가운데가 좁아 모바일 배치일 때) 맨 위에 붙는다 */
@media (min-width: 1024px) { .axis { top: 0; } }
.years, .months { position: relative; }
.years { height: 1.25rem; }
.tick { position: absolute; bottom: .25rem; padding-left: .25rem; border-left: 1px solid var(--line); font-weight: 700; color: var(--accent); }
.tick.end { translate: -100% 0; padding: 0 .25rem 0 0; border-left: 0; border-right: 1px solid var(--line); }
/* 달 줄과 달 세로선은 넓은 화면에서만 */
.months, .month-line { display: none; }
.month { position: absolute; top: .25rem; padding-left: .25rem; color: var(--sub); }
@container (min-width: 40rem) {
  .months { display: block; height: 1.25rem; border-top: 1px dotted color-mix(in srgb, var(--line) 60%, transparent); }
  .month-line { display: block; }
}

/* 작업 이름 */
.card { display: flex; flex-wrap: wrap; align-items: center; column-gap: .5rem; row-gap: .25rem; border-radius: .5rem; padding: .5rem .75rem; }
.title { min-width: 0; font-weight: 500; }
.when { font-family: var(--font-mono); font-size: .75rem; color: var(--sub); white-space: nowrap; }
.pill { flex-shrink: 0; border-radius: 9999px; padding: .125rem .625rem; font-size: .75rem; font-weight: 600; color: var(--k); background: color-mix(in srgb, var(--k) 13%, transparent); }
.outsource { margin-left: .5rem; display: inline-block; border: 1px dashed var(--line); border-radius: .375rem; padding: 0 .375rem; font-size: .75rem; font-weight: 500; color: var(--sub); white-space: nowrap; }
.ghost { font-size: clamp(4rem, 8vw, 7.5rem); color: transparent; -webkit-text-stroke: 1.5px var(--line); }

/* 막대 */
.grid-line { position: absolute; top: 0; bottom: 0; border-left: 1px dotted color-mix(in srgb, var(--line) 60%, transparent); }
.grid-line.year { border-left-style: solid; }
.band { position: absolute; top: 0; bottom: 0; background: color-mix(in srgb, var(--ink) 6%, transparent); border-inline: 1px solid color-mix(in srgb, var(--ink) 25%, transparent); }
.bar { position: absolute; top: 0; height: .5rem; min-width: .5rem; border-radius: 9999px; opacity: .85; transform-origin: left; transition: transform .8s .1s cubic-bezier(.2, .7, .2, 1), opacity .3s, box-shadow .2s; }
/* 강조와 진행 중 표시는 data 속성으로 한다. class로 하면 Vue가 다시 그릴 때 스크롤 연출 클래스(is-in)를 지워 버린다 */
.bar[data-on] { opacity: 1; box-shadow: 0 0 0 3px color-mix(in srgb, var(--c) 35%, transparent); }
/* 지금도 하는 일은 오른쪽 끝이 깜빡인다 */
.bar[data-ongoing]::after { content: ''; position: absolute; right: -.125rem; top: 50%; width: .75rem; height: .75rem; translate: 0 -50%; border-radius: 9999px; background: inherit; animation: ping 1.6s cubic-bezier(0, 0, .2, 1) infinite; }
@keyframes ping { 75%, 100% { transform: scale(2); opacity: 0; } }

/* 마우스를 올리면 같은 회사의 다른 작업은 살짝 흐려진다 */
/* 줄 전체를 흐리면 이름 칸 바탕이 비쳐 보이므로 글자와 막대만 흐린다 */
[data-focus] .row:not([data-on]) .card,
[data-focus] .row:not([data-on]) .track,
[data-focus] .lanes .bar.is-in:not([data-on]) { opacity: .5; }
.card, .track { transition: opacity .3s; }
[data-focus] .leader.is-in:not([data-on]) { opacity: .4; }

/* 스크롤 연출 */
.reveal { transition: opacity .6s ease, transform .6s cubic-bezier(.2, .7, .2, 1); }
.ready .reveal:not(.is-in) { opacity: 0; transform: translateY(1.25rem); }
.ready .reveal:not(.is-in) .bar,
.ready .lanes .bar.reveal:not(.is-in) { opacity: 0; transform: scaleX(0); }
.lanes .bar.reveal { transition: transform .8s .1s cubic-bezier(.2, .7, .2, 1), opacity .3s, box-shadow .2s; }
.ghost { transition: transform .9s cubic-bezier(.2, .7, .2, 1), opacity .9s; }
.ready .reveal:not(.is-in) > .ghost { transform: translateX(3rem); opacity: 0; }
</style>
