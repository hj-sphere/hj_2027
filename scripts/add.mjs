// 작업물 추가: npm run add
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { createInterface } from 'node:readline'

const file = new URL('../app/data/projects.ts', import.meta.url)
const source = readFileSync(file, 'utf8')
const marker = 'export const projects: Project[] = ['
if (!source.includes(marker)) {
  console.error('projects.ts에서 작업물 목록을 찾지 못했습니다.')
  process.exit(1)
}

const rl = createInterface({ input: process.stdin, output: process.stdout })
const lines = rl[Symbol.asyncIterator]()

async function ask(label, { required = false, fallback = '', check } = {}) {
  for (;;) {
    rl.setPrompt(`${label}${fallback ? ` [${fallback}]` : required ? '' : ' (없으면 Enter)'}: `)
    rl.prompt()
    const { value, done } = await lines.next()
    if (done) {
      console.log('\n취소했습니다. 바뀐 내용은 없습니다.')
      process.exit(1)
    }
    const answer = value.trim() || fallback
    const error = required && !answer ? '꼭 입력해야 합니다.' : answer && check?.(answer)
    if (!error) return answer
    console.log(`  -> ${error}`)
  }
}

const quote = s => `'${s.replace(/\\/g, '\\\\').replace(/'/g, '\\\'')}'`
const isUrl = s => /^https?:\/\//.test(s) ? '' : 'http:// 또는 https://로 시작해야 합니다.'

console.log('\n작업물을 추가합니다. 그만두려면 Ctrl+C를 누르세요.\n')

const repo = await ask('아이디 (영문, 저장소가 있으면 저장소 이름)', {
  required: true,
  check: s => !/^[\w.-]+$/.test(s) ? '영문, 숫자, - _ . 만 쓸 수 있습니다.'
    : source.includes(`repo: ${quote(s)},`) ? '이미 있는 아이디입니다.' : '',
})
const title = await ask('제목', { required: true })
const desc = await ask('설명', { fallback: title })
const year = await ask('연도', { fallback: String(new Date().getFullYear()), check: s => /^\d{4}$/.test(s) ? '' : '숫자 네 자리로 적어 주세요.' })
const period = await ask('수행 기간 (예: 2027.01.05 - 2027.03.20)')
const publishing = await ask('퍼블리싱 기간')
const type = await ask('분류 (예: 하이브리드 앱, CMS)')
const stack = await ask('기술·솔루션 (쉼표로 구분, 예: Vue, gulp, WISA)')
const open = await ask('공개할까요? (y/n)', { fallback: 'y', check: s => /^[yn]$/i.test(s) ? '' : 'y 또는 n을 입력해 주세요.' })
const isPublic = open.toLowerCase() === 'y'
const url = await ask('작업물 보기 링크', { check: isUrl })
const site = await ask('운영 사이트 주소', { check: isUrl })
const thumb = await ask('썸네일 파일 이름 (.webp 빼고. 비우면 공개 작업물은 자동 캡처)')
rl.close()

const fields = [
  ['repo', quote(repo)],
  ['title', quote(title)],
  ['desc', quote(desc)],
  ['year', year],
  ['period', period && quote(period)],
  ['publishing', publishing && quote(publishing)],
  ['type', type && quote(type)],
  ['stack', stack && `[${stack.split(',').map(s => s.trim()).filter(Boolean).map(quote).join(', ')}]`],
  ['isPublic', String(isPublic)],
  ['hidden', 'false'],
  ['url', url && quote(url)],
  ['site', site && quote(site)],
  ['thumb', thumb && quote(thumb.replace(/\.webp$/i, ''))],
].filter(([, value]) => value)

const entry = `  {\n${fields.map(([key, value]) => `    ${key}: ${value},`).join('\n')}\n  },`
writeFileSync(file, source.replace(marker, () => `${marker}\n${entry}`))

console.log(`\n추가했습니다: ${title}`)
if (thumb && !existsSync(new URL(`../public/thumbs/${thumb.replace(/\.webp$/i, '')}.webp`, import.meta.url)))
  console.log(`썸네일이 아직 없습니다. public/thumbs/${thumb.replace(/\.webp$/i, '')}.webp 파일을 넣어 주세요.`)

// 썸네일을 비워 두었으면 바로 캡처한다
if (!thumb && isPublic) await import('./thumbs.mjs')
