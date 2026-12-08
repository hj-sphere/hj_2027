// 경력: 최신순으로 적는다 (회사도, 회사 안의 작업도)
export type Kind = 'build' | 'operation' | 'accessibility' | 'prototype'

export const kindLabel: Record<Kind, string> = {
  build: '구축',
  operation: '유지보수',
  accessibility: '웹 접근성',
  prototype: '프로토타입',
}

export interface HistoryItem {
  date: string
  title: string
  /** 종류. 여러 개면 ['build', 'operation']처럼 적는다 */
  kind: Kind | Kind[]
  /** projects.ts의 저장소 이름. 있으면 눌러서 작업물 상세를 연다 */
  repo?: string
  /** 여러 곳을 한 줄로 묶을 때 목록 */
  group?: string[]
  /** 다니던 회사가 아닌 곳에서 받은 일이면 그 업체 이름. "외주 · 업체 이름"으로 표시한다 */
  outsource?: string
}

// 기간 글자를 달 번호로 바꾼다 (2015년 1월 = 2015 * 12). '현재'는 이번 달
const now = new Date()
export const thisMonth = now.getFullYear() * 12 + now.getMonth()
function toMonth(text: string, isEnd: boolean) {
  if (text.includes('현재')) return thisMonth
  const [, y, m] = text.match(/(\d{4})(?:\.(\d{1,2}))?/) ?? []
  if (!y) return thisMonth
  // 달이 없으면 (예: '2022') 시작은 1월, 끝은 12월로 본다
  return Number(y) * 12 + (m ? Number(m) - 1 : isEnd ? 11 : 0)
}
/** '2023.05 - 2024.11' → 시작 달, 끝 달 */
export function spanOf(date: string) {
  const [a, b = a] = date.split(' - ')
  return { from: toMonth(a!, false), to: toMonth(b!, true) }
}
/** 기간의 개월 수. 달이 적혀 있지 않으면 빈 글자 */
export function monthsOf(date: string) {
  if (!date.includes('.')) return ''
  const { from, to } = spanOf(date)
  return `${to - from + 1}개월`
}

export interface Era {
  company: string
  period: string
  type: '정직원' | '프리랜서'
  /** 지금 다니는 곳이면 true */
  current?: boolean
  note?: string
  items: HistoryItem[]
}

export const eras: Era[] = [
  {
    company: '(주)더피프티원',
    period: '2026.01 - 현재',
    type: '정직원',
    current: true,
    items: [
      { date: '2026.04 - 2026.07', title: '반도체협회 홈페이지 리뉴얼', kind: 'build', repo: 'kchipsrnd', outsource: '(주)스마트레인' },
      { date: '2026.01 - 현재', title: '롯데면세점 운영/유지보수', kind: 'operation' },
    ],
  },
  {
    company: '(주)아이피그룹',
    period: '2025.01 - 2025.12',
    type: '프리랜서',
    items: [
      { date: '2025.01 - 2025.12', title: '롯데면세점 운영/유지보수', kind: 'operation' },
    ],
  },
  {
    company: '(주)피씨엔',
    period: '2022.02 - 2024.12',
    type: '프리랜서',
    items: [
      { date: '2023.05 - 2024.11', title: '차세대 형사사법정보시스템 구축 (모바일 KICS)', kind: 'build', repo: 'kics' },
      { date: '2023.04 - 2023.07', title: 'MICE 미팅 사용자', kind: 'build', repo: 'mice-meeting' },
      { date: '2023.02 - 2023.04', title: 'MICE산업지식활용게시판', kind: 'build', repo: 'mice-front' },
      { date: '2023.02 - 2023.03', title: '메타버스 빌더 웹 대시보드', kind: 'build', repo: 'mice-admin' },
      { date: '2022.09 - 2022.11', title: '경기주거포털 메인 개편', kind: 'build', repo: 'housing_gg' },
      { date: '2022.04 - 2022.11', title: '라이브서울 홈페이지 리뉴얼', kind: 'build', repo: 'liveSeoul_Live' },
      { date: '2022.03 - 2022.05', title: '위플즈 IR', kind: 'build', repo: 'weeples_IR' },
      { date: '2022.02 - 2022.04', title: '위플즈 프리랜서 플랫폼 구축', kind: 'build', repo: 'weeples' },
    ],
  },
  {
    company: '(주)피씨엔',
    period: '2019.01 - 2022.01',
    type: '정직원',
    items: [
      { date: '2022.01', title: '이대목동병원 개방형실험실 구축', kind: 'build', repo: 'HBIC' },
      { date: '2021.07 - 2021.08', title: '정책 자금 원스톱 서비스(정부24) 프로토타이핑', kind: 'prototype' },
      { date: '2021.03 - 2021.12', title: '삼성서울병원 생명위기 평가도구', kind: 'build', repo: 'LifeCrisisAssessment' },
      { date: '2020.11 - 2020.12', title: '원자력병원 호스피스 센터 구축', kind: 'build', repo: 'kcch_hospice' },
      { date: '2020.11', title: '2021년 원자력병원 웹 접근성 인증 취득', kind: 'accessibility' },
      { date: '2020.05 - 2020.08', title: 'Tworld 마인크래프트 코딩교실 이벤트', kind: 'build', repo: 'minecraft' },
      { date: '2020.04 - 2020.07', title: '농심 태경농산 구축', kind: 'build', repo: 'Taekyung' },
      { date: '2019.11 - 2019.12', title: '2020년 원자력병원 웹 접근성 인증 취득', kind: 'accessibility' },
      { date: '2019.11 - 2019.12', title: '2020년 국립과천과학관 웹 접근성 인증 취득', kind: 'accessibility' },
      { date: '2019.05 - 2019.10', title: '국립과천과학관 메인·자료실 개편', kind: 'build', repo: 'scipia' },
      { date: '2019.03 - 2019.05', title: '동원 홈플러스 주문 하이브리드 앱', kind: 'build', repo: 'dwHomeplusOrderApp' },
      { date: '2019.01 - 2019.02', title: '11번가 내부운영관리 CMS 구축', kind: 'build', repo: '11st' },
      {
        date: '2019.01 - 2022.01',
        title: '동원그룹 계열사 웹사이트 운영/유지보수',
        kind: 'operation',
        group: ['동원F&B', '동원 리더스아카데미', '동원산업', '동원시스템즈', '동원건설산업', '동원홈푸드', '동원팜스', '동원와인플러스', '동원로엑스', '동원로엑스냉장', '동원그룹 (미디어동원)', '김재철닷컴', '육영재단', 'GNC', '천지인', 'SCASA'],
      },
      {
        date: '2019.01 - 2022.01',
        title: '기업·기관 웹사이트 운영/유지보수',
        kind: 'operation',
        group: ['국립과천과학관', '관광불편신고시스템', '한국원자력의학원 외부포털', '원자력병원 외부포털', '금호건설 기업 홈페이지', '금호건설 어울림', 'SK플래닛 기업 홈페이지', 'True-Innovation', '11번가 홍보팀 홈페이지'],
      },
    ],
  },
  {
    company: '(주)프로라이팅',
    period: '2015.10 - 2018.07',
    type: '정직원',
    items: [
      { date: '2015.10 - 2018.07', title: '(주)프로라이팅 홈페이지 운영 및 리뉴얼', kind: ['build', 'operation'], repo: 'prolighting' },
    ],
  },
]
