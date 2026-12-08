import type { Kind } from './history'

export interface Project {
  /** 작업물 구분용 아이디 (영문). 저장소가 있으면 보통 저장소 이름과 같다 */
  repo: string
  title: string
  desc: string
  year: number
  /** 전체 수행 기간. 있으면 이 기간에 다닌 회사의 경력에 자동으로 들어간다 */
  period?: string
  /** 경력에 보일 종류. 없으면 구축. 여러 개면 ['build', 'operation']처럼 적는다 */
  kind?: Kind | Kind[]
  /** 다니던 회사가 아닌 곳에서 받은 일이면 그 업체 이름. 경력에 "외주 · 업체 이름"으로 표시한다 */
  outsource?: string
  /** 퍼블리싱 기간 */
  publishing?: string
  /** 기간을 저장소 커밋 날짜에서 가져왔으면 true */
  fromCommits?: boolean
  /** 기술·솔루션 (gulp, Vue, WebSquare5 등). 상세에 "기술·솔루션"으로 보인다 */
  stack?: string[]
  /** 분류 (하이브리드 앱, CMS 등). 상세에 "분류"로 보인다 */
  type?: string
  /** 공개 작업물이면 true, 비공개면 false */
  isPublic: boolean
  /** true면 사이트에 보이지 않는다 */
  hidden?: boolean
  /** 작업물 보기 링크 (GitHub Pages 등). 없으면 버튼이 나오지 않는다 */
  url?: string
  /** 운영 사이트 링크. 없으면 버튼이 나오지 않는다 */
  site?: string
  /** public/thumbs 파일 이름. 비워 두면 npm run dev 때 자동으로 캡처해서 채운다 (공개 작업물만) */
  thumb?: string
  /** 썸네일로 찍을 화면 주소. 자동으로 고른 화면이 마음에 안 들 때만 적는다 */
  preview?: string
}

const pages = (path: string) => `https://hj-sphere.github.io/${path}`

// 최신순
export const projects: Project[] = [
  {
    repo: 'hy',
    title: '한국야구르트 균주소개 이벤트',
    desc: '균주소개 인트로 페이지 및 균주번호 서브 페이지 퍼블리싱',
    year: 2026,
    period: '2026.02 - 2026.05',
    // publishing: '2026.02 - 2026.05',
    outsource: '(주)스마트레인',
    stack: ['Vue', 'Nuxt'],
    isPublic: true,
    hidden: false,
    site: 'https://www.hy.co.kr/assets/strain-numbers/introduce',
    thumb: 'hy',
  },
  {
    repo: 'kchipsrnd',
    title: '반도체협회 홈페이지 리뉴얼',
    desc: '반도체협회 홈페이지 리뉴얼',
    year: 2026,
    period: '2026.04 - 2026.07',
    // publishing: '2026.05 - 2026.06',
    outsource: '(주)스마트레인',
    stack: ['gulp', 'Tailwind CSS'],
    isPublic: true,
    hidden: false,
    url: pages('kchipsrnd/'),
    thumb: 'kchipsrnd',
  },
  {
    repo: 'hj_2025',
    title: '웹 포트폴리오 2025',
    desc: '웹 포트폴리오 2025',
    year: 2025,
    stack: ['Vue', 'TypeScript'],
    isPublic: true,
    hidden: true,
    url: pages('hj_2025/'),
    thumb: 'hj_2025',
  },
  {
    repo: 'hj',
    title: '웹 포트폴리오',
    desc: '이전 웹 포트폴리오',
    year: 2024,
    stack: ['gulp'],
    isPublic: false,
    hidden: true,
  },
  {
    repo: 'kics',
    title: '차세대 형사사법정보시스템 구축 (모바일 KICS)',
    desc: '차세대 형사사법정보시스템 모바일 KICS 구축 퍼블리싱',
    year: 2023,
    period: '2023.05 - 2024.11',
    // publishing: '2023.05.08 - 2024.11.30',
    stack: ['WebSquare5'],
    isPublic: false,
    hidden: false,
  },
  {
    repo: 'mice-meeting',
    title: 'MICE 미팅 사용자',
    desc: 'MICE 미팅 사용자 화면',
    year: 2023,
    period: '2023.04 - 2023.07',
    // publishing: '2023.06 - 2023.07',
    stack: ['gulp'],
    isPublic: false,
    hidden: false,
  },
  {
    repo: 'mice-front',
    title: 'MICE산업지식활용게시판',
    desc: 'MICE산업지식활용게시판',
    year: 2023,
    period: '2023.02 - 2023.07',
    // publishing: '2023.02 - 2023.05',
    stack: ['gulp'],
    isPublic: true,
    hidden: false,
    url: pages('mice-front/html/dist/file/file-list.html'),
    thumb: 'mice-front',
  },
  {
    repo: 'mice-admin',
    title: '메타버스 빌더 웹 대시보드',
    desc: '메타버스 빌더 웹 대시보드',
    year: 2023,
    period: '2023.02 - 2023.03',
    // publishing: '2023.02 - 2023.03',
    stack: ['gulp'],
    isPublic: true,
    hidden: false,
    url: pages('mice-admin/html/dist/file-list.html'),
    thumb: 'mice-admin',
  },
  {
    repo: 'housing_gg',
    title: '경기주거포털 메인 개편',
    desc: '경기주거포털 메인 개편',
    year: 2022,
    period: '2022.09 - 2022.11',
    // publishing: '2022.09 - 2022.09',
    isPublic: true,
    hidden: false,
    url: pages('housing_gg/html/index.html'),
    thumb: 'housing_gg',
  },
  {
    repo: 'liveSeoul_Live',
    title: '라이브서울 홈페이지 리뉴얼',
    desc: '라이브서울 재구축 배포',
    year: 2022,
    period: '2022.04 - 2022.11',
    // publishing: '2022.04.20 - 2022.11.19',
    stack: ['gulp'],
    isPublic: true,
    hidden: false,
    url: pages('liveSeoul_Live/html/dist/guide/file_list.html'),
    site: 'https://tv.seoul.go.kr/main.do',
    thumb: 'liveSeoul_Live',
  },
  {
    repo: 'liveSeoul',
    title: '라이브서울 재구축 (작업 소스)',
    desc: '라이브서울 홈페이지 리뉴얼 작업 소스',
    year: 2022,
    period: '2022.04 - 2022.11',
    // publishing: '2022.04.20 - 2022.11.19',
    stack: ['gulp'],
    isPublic: false,
    hidden: true,
    thumb: 'liveSeoul_Live',
  },
  {
    repo: 'weeples_IR',
    title: '위플즈 IR',
    desc: 'weeples IR',
    year: 2022,
    period: '2022.03 - 2022.05',
    // publishing: '2022.03 - 2022.05',
    isPublic: false,
    hidden: false,
  },
  {
    repo: 'weeples',
    title: '위플즈 프리랜서 플랫폼 구축',
    desc: '위플즈 홈페이지 구축',
    year: 2022,
    period: '2022.02 - 2022.04',
    // publishing: '2022.02.07 - 2022.04.06',
    isPublic: true,
    hidden: false,
    url: pages('weeples/guide/file_list.html'),
    thumb: 'weeples',
  },
  {
    repo: 'HBIC',
    title: '이대목동병원 개방형실험실 구축',
    desc: '이대목동 개방형실험실 구축',
    year: 2022,
    period: '2022.01',
    isPublic: true,
    hidden: false,
    url: pages('HBIC/html/index.html'),
    thumb: 'HBIC',
  },
  {
    repo: 'LifeCrisisAssessment',
    title: '삼성서울병원 생명위기 평가도구',
    desc: '생명위기평가면담도구 하이브리드 앱 구축 퍼블리싱 (관리자·사용자 페이지)',
    year: 2021,
    period: '2021.03 - 2021.12',
    // period: '2021.03.02 - 2021.12.31',
    // publishing: '2021.05.10 - 2021.05.28',
    type: '하이브리드 앱',
    isPublic: true,
    hidden: false,
    url: pages('LifeCrisisAssessment/guide/file_list.html'),
    thumb: 'LifeCrisisAssessment',
  },
  {
    repo: 'kcch_hospice',
    title: '원자력병원 호스피스 센터 구축',
    desc: '원자력병원 권역별 호스피스 센터 구축 퍼블리싱',
    year: 2020,
    period: '2020.11 - 2020.12',
    // publishing: '2020.11.16 - 2020.12.31',
    isPublic: true,
    hidden: false,
    url: pages('kcch_hospice/guide/file_list.html'),
    site: 'https://www.kcch.re.kr/hospice/index.do',
    thumb: 'kcch_hospice',
  },
  {
    repo: 'minecraft',
    title: 'Tworld 마인크래프트 코딩교실 이벤트',
    desc: '이벤트 페이지, 우수작·응모작 목록, 당첨자 페이지',
    year: 2020,
    period: '2020.05 - 2020.08',
    // publishing: '2020.05.26 - 2020.08.05',
    type: 'Tworld 이벤트 페이지',
    isPublic: true,
    hidden: false,
    url: pages('minecraft/front/'),
    thumb: 'minecraft',
  },
  {
    repo: 'Taekyung',
    title: '농심 태경농산 구축',
    desc: '태경농산(농심 계열사) 홈페이지 리뉴얼 구축. 국문·영문 사용자 페이지',
    year: 2020,
    period: '2020.04 - 2020.07',
    // publishing: '국문 2020.05.04 - 06.23, 영문 2020.07.08 - 07.18',
    isPublic: true,
    hidden: false,
    url: pages('Taekyung/pub/guide/file_list.html'),
    site: 'http://www.itaekyung.com',
    thumb: 'Taekyung',
  },
  {
    repo: 'scipia',
    title: '국립과천과학관 메인·자료실 개편',
    desc: '국립과천과학관 메인, 자료실 개편',
    year: 2019,
    period: '2019.05 - 2019.10',
    // period: '메인 2019.05.20 - 06.22, 자료실 2019.08.14 - 10.25',
    // publishing: '메인 2019.06.01 - 06.08, 자료실 2019.09.20 - 09.26',
    isPublic: false,
    hidden: false,
    thumb: 'scipia',
  },
  {
    repo: 'dwHomeplusOrderApp',
    title: '동원 홈플러스 주문 하이브리드 앱',
    desc: '동원 홈플러스 주문 하이브리드 앱',
    year: 2019,
    period: '2019.03 - 2019.05',
    // period: '2019.03.26 - 2019.05.15',
    // publishing: '2019.04.15 - 2019.04.24',
    type: '하이브리드 앱',
    isPublic: false,
    hidden: false,
    thumb: 'dwHomeplusOrderApp',
  },
  {
    repo: '11st',
    title: '11번가 내부운영관리 CMS 구축',
    desc: '11번가 내부운영관리 CMS 페이지 구축',
    year: 2019,
    period: '2019.01 - 2019.02',
    // period: '2019.01.03 - 2019.02.22',
    // publishing: '2019.01.03 - 2019.01.18',
    type: 'CMS',
    isPublic: true,
    hidden: false,
    url: pages('11st/pub/guide/file_list.html'),
    thumb: '11st',
  },
  {
    repo: 'prolighting',
    title: '(주)프로라이팅 홈페이지 운영 및 리뉴얼',
    desc: '(주)프로라이팅 홈페이지 운영과 리뉴얼. 솔루션 이전, 홈페이지 전체 리뉴얼',
    year: 2017,
    period: '2015.10 - 2018.07',
    kind: ['build', 'operation'],
    stack: ['영카트', 'WISA'],
    isPublic: true,
    hidden: false,
    site: 'https://www.prolighting.co.kr/',
    thumb: 'prolighting',
  },
]

// 화면에 보여 줄 작업물
export const visibleProjects = projects.filter(p => !p.hidden)

export const profile = {
  name: '김효주',
  role: '웹 퍼블리셔',
  since: '2015-10-26',
  email: 'craz1369@gmail.com',
  github: 'https://github.com/hj-sphere',
  strengths: [
    { name: 'Markup', text: '웹 호환성과 접근성을 지키고, 재활용 가능한 코드를 작성합니다.' },
    { name: 'Co-work', text: '다른 팀원과 원활히 협업해 완성도를 높입니다.' },
    { name: 'Skill up', text: '생산성과 협업을 위한 기술을 끊임없이 배우고 공유합니다.' },
    { name: 'Outputs', text: '산출물이 빠지지 않도록 꼼꼼하게 확인합니다.' },
  ],
  skills: ['HTML5', 'CSS3', 'Sass / SCSS', 'JavaScript / jQuery', 'TypeScript', 'Vue', 'Webpack', 'gulp', 'Git', 'WebSquare5', 'Photoshop'],
}
