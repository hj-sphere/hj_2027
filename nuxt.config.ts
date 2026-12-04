import tailwindcss from '@tailwindcss/vite'

// GitHub Pages 주소: https://hj-sphere.github.io/hj_2027/
const baseURL = process.env.NODE_ENV === 'production' ? '/hj_2027/' : '/'

// 화면이 그려지기 전에 테마를 정해 깜빡임을 막는다
const themeInit = `(function(){try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}})()`

export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  devtools: { enabled: false },
  css: ['~/assets/css/main.css'],
  vite: { plugins: [tailwindcss()] },
  app: {
    baseURL,
    head: {
      htmlAttrs: { lang: 'ko' },
      title: '김효주 | 웹 퍼블리셔 포트폴리오',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'description', content: '웹 퍼블리셔 김효주의 포트폴리오입니다.' },
      ],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: `${baseURL}favicon.svg` }],
      script: [{ innerHTML: themeInit }],
    },
  },
})
