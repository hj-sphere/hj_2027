// 썸네일 자동 캡처: npm run thumbs (npm run dev, npm run add 때도 자동으로 실행된다)
// - 썸네일이 없는 공개 작업물만 캡처한다. 이미 있는 썸네일과 비공개 작업물은 건드리지 않는다
// - 캡처할 화면: preview(직접 지정) → url(파일 목록이면 그 안의 index.html, main.html) → site(라이브 페이지)
// - 다시 찍기: npm run thumbs -- 아이디 (여러 개는 띄어서)
import { existsSync, readFileSync, writeFileSync } from 'node:fs'

const root = new URL('../', import.meta.url)
const dataFile = new URL('app/data/projects.ts', root)
const thumbPath = name => new URL(`public/thumbs/${name}.webp`, root)

const again = process.argv.slice(2)
const { projects } = await import(dataFile)

// 캡처할 작업물 고르기
const todo = projects.filter((p) => {
  if (again.length) return again.includes(p.repo)
  if (!p.isPublic) return false // 비공개는 캡처하지 않는다
  if (p.thumb || existsSync(thumbPath(p.repo))) return false // 이미 있다
  return true
})
const sources = p => [p.preview, p.url, p.site].filter(Boolean)
const none = todo.filter(p => !sources(p).length)
for (const p of none) console.log(`[썸네일] ${p.repo}: 작업 페이지와 운영 사이트가 없어 썸네일 없음으로 표시합니다.`)
const work = todo.filter(p => sources(p).length)
if (!work.length) process.exit(0)

// 캡처 도구와 Chrome 찾기. 없으면 건너뛴다 (개발 서버는 그대로 켜진다)
let puppeteer
try { puppeteer = (await import('puppeteer-core')).default }
catch { console.log('[썸네일] puppeteer-core가 없어 건너뜁니다. npm install을 실행해 주세요.'); process.exit(0) }
const chrome = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].find(path => path && existsSync(path))
if (!chrome) { console.log('[썸네일] Chrome을 찾지 못해 건너뜁니다. CHROME_PATH에 Chrome 경로를 넣어 주세요.'); process.exit(0) }

const wait = ms => new Promise(r => setTimeout(r, ms))
const browser = await puppeteer.launch({ executablePath: chrome, headless: true })
const page = await browser.newPage()

async function open(url) {
  const res = await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 }).catch(() => null)
  return !!res && res.status() < 400
}
// 파일 목록 화면이면 그 안의 index.html(없으면 main.html)로 들어간다
async function openWork(url) {
  if (!await open(url)) return false
  const isList = /file[_-]?list/i.test(url) || /file ?list|파일 ?목록/i.test(await page.title())
  if (!isList) return true
  const inner = await page.evaluate(() => {
    const links = [...document.querySelectorAll('a[href]')].map(a => a.href).filter(h => /\.html?($|[?#])/i.test(h))
    return links.find(h => /\/index\.html?($|[?#])/i.test(h)) ?? links.find(h => /\/main\.html?($|[?#])/i.test(h)) ?? null
  })
  return !!inner && open(inner)
}

// projects.ts의 해당 작업물에 thumb 한 줄을 넣는다
function writeThumb(repo) {
  const text = readFileSync(dataFile, 'utf8')
  const at = text.indexOf(`repo: '${repo}',`)
  if (at < 0) return
  const end = text.indexOf('\n  },', at)
  const block = text.slice(at, end)
  if (/\n\s*thumb:/.test(block)) return
  writeFileSync(dataFile, `${text.slice(0, end)}\n    thumb: '${repo}',${text.slice(end)}`)
}

for (const p of work) {
  const tries = [
    p.preview && (() => open(p.preview)),
    p.url && (() => openWork(p.url)),
    p.site && (() => open(p.site)),
  ].filter(Boolean)
  await page.setViewport({ width: 1440, height: 900 })
  let ok = false
  for (const t of tries) if ((ok = await t())) break
  if (!ok) { console.log(`[썸네일] ${p.repo}: 화면을 열지 못해 썸네일 없음으로 표시합니다.`); continue }

  // 화면이 다 그려질 때까지 기다리고, "닫기" 팝업을 닫는다
  await wait(5000)
  await page.evaluate(() => { for (const e of document.querySelectorAll('a,button,label,span')) if (/^닫기( ?[x×])?$/i.test(e.textContent.trim()) && e.offsetParent) e.click() })
  await wait(1500)
  const shot = await page.screenshot({ type: 'jpeg', quality: 90, encoding: 'base64' })

  // 1120×700(16:10) WebP로 줄여서 저장한다
  await page.setViewport({ width: 1120, height: 700 })
  await page.setContent(`<style>body{margin:0}img{width:100vw;height:100vh;object-fit:cover;object-position:top;display:block}</style><img src="data:image/jpeg;base64,${shot}">`)
  await wait(300)
  // 다시 찍을 때 thumb 이름이 따로 있으면 그 파일을 바꾼다
  const name = p.thumb ?? p.repo
  await page.screenshot({ path: thumbPath(name), type: 'webp', quality: 82 })
  if (!p.thumb) writeThumb(p.repo)
  console.log(`[썸네일] ${p.repo}: 캡처했습니다 → public/thumbs/${name}.webp`)
}
await browser.close()
